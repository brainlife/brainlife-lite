import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/axios.config';
import ProjectDashboard, { cardSlots } from './ProjectDashboard';

const authState = vi.hoisted(() => ({ value: { auth: { payload: {} as { sub?: number } } } }));

vi.mock('@/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => authState.value }));
vi.mock('@/components/PlotlyChart', () => ({
    default: ({ data }: { data: unknown[] }) => <div data-testid="plot" data-traces={data.length} />,
}));
vi.mock('./components/DashboardControlBar', () => ({ default: () => <div>controls</div> }));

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

function mockApi() {
    get.mockImplementation(async (url: string) => {
        const u = String(url);
        if (u.includes('/summary')) return { data: summary };
        if (u.includes('participant/')) throw new Error('401');
        return { data: project };
    });
}

function renderPage() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(['projects', 'details', 'p'], project);
    return render(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={['/projects/p']}>
                <Routes>
                    <Route path="/projects/:projectId" element={<ProjectDashboard projectId="p" />} />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
}

describe('ProjectDashboard', () => {
    beforeEach(() => {
        get.mockReset();
        authState.value = { auth: { payload: {} } };
    });

    it('with only reports combos selects Reports and Coverage slots, and renders Coverage', async () => {
        const slots = cardSlots.filter((s) => s.show(summary as never, false)).map((s) => s.id);
        expect(slots).toEqual(['reports', 'coverage']);
        mockApi();
        renderPage();
        expect(await screen.findByText('Coverage')).toBeInTheDocument();
        expect(screen.getAllByTestId('plot')).toHaveLength(1);
        expect(screen.getByText('Derivatives')).toBeInTheDocument();
        expect(screen.getByText(/^types · updated/)).toBeInTheDocument();
        expect(screen.queryByText(/sessions$/)).not.toBeInTheDocument();
        expect(screen.getByText('Data in this project')).toBeInTheDocument();
        expect(screen.queryByText('Runs per month')).not.toBeInTheDocument();
    });

    it('shows Participants (which holds the phenotypes) only with participant access', () => {
        const shown = (participants: boolean) =>
            cardSlots.filter((s) => s.show(summary as never, participants)).map((s) => s.id);
        expect(shown(true)[0]).toBe('participants');
        expect(shown(false)).not.toContain('participants');
        expect(shown(true)).not.toContain('phenotypes');
    });

    it('lists the project-wide cards in slot order', () => {
        expect(cardSlots.map((s) => s.id)).toEqual([
            'participants',
            'reports',
            'coverage',
            'tractmeasures',
            'parcstats',
            'conmat',
        ]);
    });
});
