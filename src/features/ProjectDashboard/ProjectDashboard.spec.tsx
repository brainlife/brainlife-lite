import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/axios.config';
import ProjectOverview from '@features/ProjectOverview/ProjectOverview';
import ProjectDashboard, { cardSlots } from './ProjectDashboard';

vi.mock('@/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/components/PlotlyChart', () => ({
    default: ({ data }: { data: unknown[] }) => <div data-testid="plot" data-traces={data.length} />,
}));
vi.mock('@features/ProjectOverview/components/ProjectPageSidebar', () => ({ default: () => null }));
vi.mock('@features/ProjectOverview/components/ProjectPageHeader', () => ({ default: () => null }));
vi.mock('./components/DashboardControlBar', () => ({ default: () => <div>controls</div> }));
vi.mock('@features/ProjectOverview/components/ProjectOverviewAccordionItemCitations', () => ({ default: () => null }));
vi.mock('@features/ProjectOverview/components/ProjectOverviewAccordionItemRelatedArticles', () => ({
    default: () => null,
}));

const get = vi.mocked(axiosInstance.get);
const project = {
    _id: 'p',
    name: 'P',
    readme: 'About text',
    stats: { datasets: { subject_count: 7 } },
    relatedPapers: [],
};

const summary = {
    version: 1,
    updated: new Date().toISOString(),
    hasSessions: false,
    sessions: [],
    datatypes: [{ datatype_id: 'dt1', name: 'tract measures', card: null, subjects: 2 }],
    combos: { reports: [{ key: 'k', app_id: 'a', app_name: 'A', tags: [], subjects: 2 }] },
    coverage: { subjects: ['01', '02'], datatype_ids: ['dt1'], cells: [[1], [2]] },
};

function mockApi(summaryResponse: 'ok' | 'null' | 'error') {
    get.mockImplementation(async (url: string) => {
        const u = String(url);
        if (u.includes('/summary')) {
            if (summaryResponse === 'error') throw new Error('500');
            if (summaryResponse === 'null')
                throw new AxiosError('404', '404', undefined, undefined, { status: 404 } as never);
            return { data: summary };
        }
        if (u.includes('participant/')) throw new Error('401');
        return { data: project };
    });
}

function renderPage(ui: 'dashboard' | 'overview') {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(['projects', 'details', 'p'], project);
    return render(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={['/projects/p']}>
                <Routes>
                    <Route
                        path="/projects/:projectId"
                        element={ui === 'overview' ? <ProjectOverview /> : <ProjectDashboard projectId="p" />}
                    />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
}

describe('ProjectDashboard', () => {
    beforeEach(() => get.mockReset());

    it('shows no cards when the summary is null, with subjects from the project record', async () => {
        mockApi('null');
        renderPage('overview');
        expect(await screen.findByText('7')).toBeInTheDocument();
        expect(screen.queryByText('Coverage')).not.toBeInTheDocument();
        expect(screen.queryByTestId('plot')).not.toBeInTheDocument();
        expect(screen.getByText('About')).toBeInTheDocument();
    });

    it('with only reports combos selects Reports and Coverage slots, and renders Coverage', async () => {
        const slots = cardSlots.filter((s) => s.show(summary as never, false)).map((s) => s.id);
        expect(slots).toEqual(['reports', 'coverage']);
        mockApi('ok');
        renderPage('dashboard');
        expect(await screen.findByText('Coverage')).toBeInTheDocument();
        expect(screen.getAllByTestId('plot')).toHaveLength(2);
        expect(screen.getByText('Derivative types')).toBeInTheDocument();
        expect(screen.queryByText('Sessions')).not.toBeInTheDocument();
    });

    it('orders the project-wide cards before the derivative cards and pairs rows by column count', () => {
        expect(cardSlots.map((s) => s.id)).toEqual([
            'participants',
            'reports',
            'coverage',
            'tractmeasures',
            'parcstats',
            'conmat',
        ]);
        const column = (id: string, columns: number, shown: string[]) =>
            cardSlots.find((s) => s.id === id)?.gridColumn?.(columns, new Set(shown)) ?? 'auto';
        const all = cardSlots.map((s) => s.id);
        expect(column('tractmeasures', 2, all)).toBe('1 / -1');
        expect(column('conmat', 2, all)).toBe('auto');
        expect(column('tractmeasures', 3, all)).toBe('span 2');
        expect(column('conmat', 3, all)).toBe('1 / -1');
        // without ROI stats neither card is left beside an empty cell
        expect(column('conmat', 2, ['tractmeasures', 'conmat'])).toBe('1 / -1');
        expect(column('tractmeasures', 3, ['tractmeasures', 'conmat'])).toBe('1 / -1');
    });

    it('shows an info alert and still renders About when the summary fails', async () => {
        mockApi('error');
        renderPage('overview');
        expect(await screen.findByText('Dashboard unavailable')).toBeInTheDocument();
        expect(screen.getByText('About')).toBeInTheDocument();
        expect(screen.getByText('About text')).toBeInTheDocument();
    });
});
