import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/app/axios.config';
import ProjectOverview from './ProjectOverview';

const authState = vi.hoisted(() => ({ value: { auth: { payload: {} as { sub?: number } } } }));

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => authState.value }));
vi.mock('@features/ProjectOverview/components/ProjectPageSidebar', () => ({ default: () => null }));
vi.mock('@features/ProjectOverview/components/ProjectPageHeader', () => ({ default: () => null }));
vi.mock('@features/ProjectOverview/components/ProjectOverviewAccordionItemCitations', () => ({ default: () => null }));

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
    combos: {},
    coverage: { subjects: ['01', '02'], datatype_ids: ['dt1'], cells: [[1], [2]] },
};

function mockApi(summaryResponse: 'ok' | 'null' | 'error') {
    get.mockImplementation(async (url: string) => {
        const requestUrl = String(url);
        if (requestUrl.includes('/summary')) {
            if (summaryResponse === 'error')
                throw new AxiosError('500', '500', undefined, undefined, { status: 500 } as never);
            if (summaryResponse === 'ok') return { data: summary };
            throw new AxiosError('404', '404', undefined, undefined, { status: 404 } as never);
        }
        return { data: project };
    });
}

const derivativesTile = () => within(screen.getByText('Derivatives').parentElement as HTMLElement);

function renderOverview() {
    // the summary query sets its own retry for a 500, so only the delay between retries can be turned off
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, retryDelay: 0 } } });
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

    it("shows stat tiles with 'not built yet' when the summary is null, with subjects from the project record", async () => {
        mockApi('null');
        renderOverview();
        expect(await screen.findByText('0 datasets · 7 subjects')).toBeInTheDocument();
        expect(await screen.findByText('dashboard not built yet')).toBeInTheDocument();
        expect(screen.getByText('About')).toBeInTheDocument();
        expect(screen.queryByText('Dashboard unavailable')).not.toBeInTheDocument();
    });

    it('shows the derivative count from the summary on the Derivatives tile', async () => {
        mockApi('ok');
        renderOverview();
        expect(await screen.findByText(/^types · updated/)).toBeInTheDocument();
        expect(derivativesTile().getByText('1')).toBeInTheDocument();
        expect(screen.queryByText(/sessions$/)).not.toBeInTheDocument();
        expect(screen.queryByText('Dashboard unavailable')).not.toBeInTheDocument();
    });

    it('shows an info alert and still renders About when the summary fails', async () => {
        mockApi('error');
        renderOverview();
        expect(await screen.findByText('Dashboard unavailable')).toBeInTheDocument();
        expect(screen.getByText('About')).toBeInTheDocument();
        expect(screen.getByText('About text')).toBeInTheDocument();
        expect(derivativesTile().getByText('—')).toBeInTheDocument();
        expect(derivativesTile().getByText('dashboard unavailable')).toBeInTheDocument();
        expect(screen.queryByText('dashboard not built yet')).not.toBeInTheDocument();
    });
});
