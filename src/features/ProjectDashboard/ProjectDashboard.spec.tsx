import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/axios.config';
import ProjectDashboard from './ProjectDashboard';

const authState = vi.hoisted(() => ({ value: { auth: { payload: {} as { sub?: number } } } }));

vi.mock('@/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => authState.value }));

const mockGet = vi.mocked(axiosInstance.get);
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
    mockGet.mockImplementation(async (url: string) => {
        const requestUrl = String(url);
        if (requestUrl.includes('/summary')) {
            if (summaryResponse === 'error')
                throw new AxiosError('500', '500', undefined, undefined, { status: 500 } as never);
            if (summaryResponse === 'null')
                throw new AxiosError('404', '404', undefined, undefined, { status: 404 } as never);
            return { data: summary };
        }
        return { data: project };
    });
}

const derivativesTile = () => within(screen.getByText('Derivatives').parentElement as HTMLElement);

function renderPage() {
    // the summary query sets its own retry for a 500, so only the delay between retries can be turned off
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, retryDelay: 0 } } });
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
        mockGet.mockReset();
        authState.value = { auth: { payload: {} } };
    });

    it('shows the stat tiles with the derivative count from the summary', async () => {
        mockApi('ok');
        renderPage();
        expect(await screen.findByText('Derivatives')).toBeInTheDocument();
        expect(await screen.findByText(/^types · updated/)).toBeInTheDocument();
        expect(derivativesTile().getByText('1')).toBeInTheDocument();
        expect(screen.queryByText(/sessions$/)).not.toBeInTheDocument();
        expect(screen.getByText('Data in this project')).toBeInTheDocument();
        expect(screen.queryByText('Runs per month')).not.toBeInTheDocument();
    });

    it('shows an info alert when the summary fails', async () => {
        mockApi('error');
        renderPage();
        expect(await screen.findByText('Dashboard unavailable')).toBeInTheDocument();
        expect(derivativesTile().getByText('—')).toBeInTheDocument();
        expect(derivativesTile().getByText('dashboard unavailable')).toBeInTheDocument();
        expect(screen.queryByText('dashboard not built yet')).not.toBeInTheDocument();
    });

    it('shows the tiles without an alert when the summary resolves to null', async () => {
        mockApi('null');
        renderPage();
        expect(await screen.findByText('dashboard not built yet')).toBeInTheDocument();
        expect(screen.queryByText('Dashboard unavailable')).not.toBeInTheDocument();
    });
});
