import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/axios.config';
import ProjectDashboard from './ProjectDashboard';

const authState = vi.hoisted(() => ({ value: { auth: { payload: {} as { sub?: number } } } }));

vi.mock('@/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => authState.value }));
vi.mock('./components/ProjectResourceCards', () => ({ default: () => <div>resource cards</div> }));

const get = vi.mocked(axiosInstance.get);
const project = {
    _id: 'p',
    name: 'P',
    readme: 'About text',
    stats: { datasets: { subject_count: 7 } },
    relatedPapers: [],
};

function mockApi(summaryResponse: 'ok' | 'error') {
    get.mockImplementation(async (url: string) => {
        if (String(url).includes('/summary')) {
            if (summaryResponse === 'error')
                throw new AxiosError('403', '403', undefined, undefined, { status: 403 } as never);
            return { data: { version: 1 } };
        }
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

    it('renders the resource cards and no alert when the summary loads', async () => {
        mockApi('ok');
        renderPage();
        expect(await screen.findByText('resource cards')).toBeInTheDocument();
        expect(screen.queryByText('Dashboard unavailable')).not.toBeInTheDocument();
    });

    it('keeps the resource cards and shows an info alert when the summary fails', async () => {
        mockApi('error');
        renderPage();
        expect(await screen.findByText('Dashboard unavailable')).toBeInTheDocument();
        expect(screen.getByText('resource cards')).toBeInTheDocument();
    });
});
