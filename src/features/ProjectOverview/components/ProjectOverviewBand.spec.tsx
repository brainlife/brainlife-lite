import axiosInstance from '@/app/axios.config';
import type { IDashboardSummary } from '@/domains/dashboard/dashboardQueries';
import type { IProject } from '@/domains/project/Project.model';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ProjectOverviewBand from './ProjectOverviewBand';
import ProjectResourceCards from './ProjectResourceCards';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
const authState = vi.hoisted(() => ({ sub: 7 as number | undefined }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth: { payload: { sub: authState.sub } } }) }));

const mockGet = vi.mocked(axiosInstance.get);

const project = {
    _id: 'p0000000000000000000000a',
    name: 'Scoped',
    group_id: 42,
    admins: [],
    members: ['7'],
    guests: [],
    stats: {
        datasets: { size: 10, count: 1, subject_count: 1, datatypes_detail: [] },
        apps: [{ count: 1, app: { _id: 'a1', name: 'App A', github: 'org/app-a' } }],
        resources: [{ resource_id: 'r1', name: 'Cluster', total_walltime: 3_600_000, count: 2 }],
    },
} as unknown as IProject;

const finished = new Date(Date.now() - 2 * 86_400_000).toISOString();

function isCatalogLookup(url: string, params: Record<string, unknown> = {}) {
    const find = String(params.find ?? '');
    if (url.endsWith('profile/list')) return true;
    if (url.endsWith('datatype')) return true;
    if (url.endsWith('resource')) return find.includes('removed');
    if (url.endsWith('app') && params.select === 'inputs outputs') return true;
    // which App branches are BIDS Apps, to split the project's runs like the Hub does
    if (url.endsWith('app') && find.includes('"kind":"bids-app"')) return true;
    if (url.endsWith('app?')) return find.includes('"github":{"$in"');
    return false;
}

beforeEach(() => {
    mockGet.mockImplementation(async (url: string) => {
        if (url.endsWith('task/monthly')) return { data: { computed_date: null, rows: [] } };
        if (url.endsWith('task'))
            return {
                data: {
                    tasks: [
                        {
                            _id: 't1',
                            status: 'finished',
                            service: 'org/app-a',
                            resource_id: 'r1',
                            _group_id: 42,
                            start_date: finished,
                            finish_date: finished,
                        },
                    ],
                },
            };
        if (url.endsWith('resource')) return { data: { resources: [{ _id: 'r1', name: 'Cluster', status: 'ok' }] } };
        if (url.endsWith('app?')) return { data: { apps: [{ _id: 'a1', name: 'App A', github: 'org/app-a' }] } };
        if (url.endsWith('app')) return { data: { apps: [] } };
        if (url.endsWith('datatype')) return { data: { datatypes: [] } };
        return { data: { profiles: [] } };
    });
});
afterEach(() => {
    mockGet.mockReset();
    authState.sub = 7;
});

const cardTitles = ['Data by datatype', 'Apps used in this project', 'Compute by resource'];

function renderBandAndCards(summary: IDashboardSummary | null = null) {
    return render(
        <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
            <MemoryRouter>
                <ProjectOverviewBand
                    project={project}
                    summary={summary}
                    summaryLoading={false}
                    summaryUnavailable={false}
                />
                <ProjectResourceCards project={project} />
            </MemoryRouter>
        </QueryClientProvider>
    );
}

describe('ProjectOverviewBand', () => {
    it("asks only for this project's data (by group id or project id), apart from catalog lookups", async () => {
        renderBandAndCards();
        expect(await screen.findByText('Data in this project')).toBeInTheDocument();
        for (const title of cardTitles) expect(await screen.findByText(title)).toBeInTheDocument();
        expect(await screen.findByText('App A')).toBeInTheDocument();
        await waitFor(() => expect(mockGet.mock.calls.some(([url]) => url.endsWith('app?'))).toBe(true));

        const requests = mockGet.mock.calls.map(([url, config]) => ({
            url,
            params: (config?.params ?? {}) as Record<string, unknown>,
        }));
        expect(requests.some(({ url }) => url.endsWith('service/usage'))).toBe(false);
        const unscoped = requests.filter(({ url, params }) => {
            const find = typeof params.find === 'string' ? JSON.parse(params.find) : params.find;
            const scoped =
                JSON.stringify(find?._group_id) === '{"$in":[42]}' ||
                find?._group_id === 42 ||
                params.group_ids === '42' ||
                JSON.stringify(params).includes(project._id as string);
            return !scoped && !isCatalogLookup(url, params);
        });
        expect(unscoped).toEqual([]);
        expect(requests.filter(({ url }) => url.endsWith('task')).length).toBeGreaterThan(0);
    });

    it('shows the Derivatives tile from the summary', async () => {
        const summary = {
            updated: new Date().toISOString(),
            hasSessions: false,
            sessions: [],
            datatypes: [{ datatype_id: 'dt1', name: 'tract measures', card: null, subjects: 2 }],
        } as unknown as IDashboardSummary;
        renderBandAndCards(summary);
        expect(await screen.findByText('Derivatives')).toBeInTheDocument();
        expect(screen.getByText(/^types · updated/)).toBeInTheDocument();
        expect(screen.queryByText(/sessions$/)).not.toBeInTheDocument();
    });

    it("shows a signed-in non-member no Hub cards and a dash for runs, since amaretti won't return them", () => {
        authState.sub = 99;
        renderBandAndCards();
        for (const title of cardTitles) expect(screen.queryByText(title)).not.toBeInTheDocument();
        expect(screen.getAllByText('runs are not available to you')).toHaveLength(2);
    });

    it('shows a signed-out visitor no Hub cards and a dash for runs', () => {
        authState.sub = undefined;
        renderBandAndCards();
        for (const title of cardTitles) expect(screen.queryByText(title)).not.toBeInTheDocument();
        expect(screen.getAllByText('runs are not available to you')).toHaveLength(2);
    });
});
