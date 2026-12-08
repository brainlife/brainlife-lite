import axiosInstance from '@/axios.config';
import type { IProject } from '@/models/Project.model';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ProjectOverviewBand from './ProjectOverviewBand';

vi.mock('@/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ auth: { payload: { sub: 7 } } }) }));

const mockGet = vi.mocked(axiosInstance.get);

const project = {
    _id: 'p0000000000000000000000a',
    name: 'Scoped',
    group_id: 42,
    admins: [],
    members: [],
    guests: [],
    stats: {
        datasets: { size: 10, count: 1, subject_count: 1, datatypes_detail: [] },
        // the project record names its apps; their all-users statistics must not be asked for
        apps: [{ count: 1, app: { _id: 'a1', name: 'App A', github: 'org/app-a' } }],
        resources: [{ resource_id: 'r1', name: 'Cluster', total_walltime: 3_600_000, count: 2 }],
    },
} as unknown as IProject;

const finished = new Date(Date.now() - 2 * 86_400_000).toISOString();

/**
 * Catalog lookups the band may make without the project's filter: they give names, ids and a resource's status, and
 * none of their statistics are shown (asserted per card in the hooks). Everything else must name the project.
 */
function isCatalogLookup(url: string, params: Record<string, unknown> = {}) {
    const find = String(params.find ?? '');
    if (url.endsWith('profile/list')) return true; // the viewer's own agreements
    if (url.endsWith('datatype')) return true; // datatype names
    if (url.endsWith('resource')) return find.includes('removed'); // resource names, status, enabled groups
    if (url.endsWith('app') && params.select === 'inputs outputs') return true; // datatype map
    if (url.endsWith('app?')) return find.includes('"github":{"$in"'); // app names for runs of this project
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
afterEach(() => mockGet.mockReset());

describe('ProjectOverviewBand', () => {
    it("asks only for this project's data (by group id or project id), apart from catalog lookups", async () => {
        render(
            <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
                <MemoryRouter>
                    <ProjectOverviewBand project={project} summary={null} summaryLoading={false} />
                </MemoryRouter>
            </QueryClientProvider>
        );
        expect(await screen.findByText('App A')).toBeInTheDocument();
        await waitFor(() => expect(mockGet.mock.calls.some(([url]) => url.endsWith('app?'))).toBe(true));

        const requests = mockGet.mock.calls.map(([url, config]) => ({
            url,
            params: (config?.params ?? {}) as Record<string, unknown>,
        }));
        // all-users statistics: an app's usage over every user is never asked for
        expect(requests.some(({ url }) => url.endsWith('service/usage'))).toBe(false);
        const unscoped = requests.filter(({ url, params }) => {
            const find = typeof params.find === 'string' ? JSON.parse(params.find) : params.find;
            const scoped =
                JSON.stringify(find?._group_id) === '{"$in":[42]}' ||
                params.group_ids === '42' ||
                JSON.stringify(params).includes(project._id as string);
            return !scoped && !isCatalogLookup(url, params);
        });
        expect(unscoped).toEqual([]);
        // the project's runs were asked for (60 days, 12 months, monthly counts)
        expect(requests.filter(({ url }) => url.endsWith('task')).length).toBeGreaterThan(0);
        expect(requests.some(({ url }) => url.endsWith('task/monthly'))).toBe(true);
    });
});
