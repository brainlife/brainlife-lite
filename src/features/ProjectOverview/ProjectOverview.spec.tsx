import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/axios.config';
import ProjectOverview from './ProjectOverview';

const authState = vi.hoisted(() => ({ value: { auth: { payload: {} as { sub?: number } } } }));

vi.mock('@/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => authState.value }));
vi.mock('@/components/PlotlyChart', () => ({
    default: ({ data }: { data: unknown[] }) => <div data-testid="plot" data-traces={data.length} />,
}));
vi.mock('@features/ProjectOverview/components/ProjectPageSidebar', () => ({ default: () => null }));
vi.mock('@features/ProjectOverview/components/ProjectPageHeader', () => ({ default: () => null }));
vi.mock('@features/ProjectDashboard/components/DashboardControlBar', () => ({ default: () => <div>controls</div> }));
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

function mockApi(summaryResponse: 'null' | 'error') {
    get.mockImplementation(async (url: string) => {
        const u = String(url);
        if (u.includes('/summary')) {
            if (summaryResponse === 'error')
                throw new AxiosError('403', '403', undefined, undefined, { status: 403 } as never);
            throw new AxiosError('404', '404', undefined, undefined, { status: 404 } as never);
        }
        if (u.includes('participant/')) throw new Error('401');
        return { data: project };
    });
}

function renderOverview() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(['projects', 'details', 'p'], project);
    return render(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={['/projects/p']}>
                <Routes>
                    <Route path="/projects/:projectId" element={<ProjectOverview />} />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
}

describe('ProjectOverview', () => {
    beforeEach(() => {
        get.mockReset();
        authState.value = { auth: { payload: {} } };
    });

    it('shows no cards when the summary is null, with subjects from the project record', async () => {
        mockApi('null');
        renderOverview();
        expect(await screen.findByText('0 datasets · 7 subjects')).toBeInTheDocument();
        expect(await screen.findByText('dashboard not built yet')).toBeInTheDocument();
        expect(screen.queryByText('Coverage')).not.toBeInTheDocument();
        expect(screen.queryByTestId('plot')).not.toBeInTheDocument();
        expect(screen.getByText('About')).toBeInTheDocument();
    });

    it('shows an info alert and still renders About when the summary fails', async () => {
        mockApi('error');
        renderOverview();
        expect(await screen.findByText('Dashboard unavailable')).toBeInTheDocument();
        expect(screen.getByText('About')).toBeInTheDocument();
        expect(screen.getByText('About text')).toBeInTheDocument();
    });
});
