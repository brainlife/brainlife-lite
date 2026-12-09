import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { useEffect } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/axios.config';
import ProjectPage from './ProjectPage';

const counts = vi.hoisted(() => ({ skeleton: 0, dashboard: 0 }));

vi.mock('@/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ auth: { payload: {} } }) }));
vi.mock('@/features/Project/components/ProjectPageSkeleton', () => ({
    default: () => {
        counts.skeleton++;
        return <div>skeleton</div>;
    },
}));
vi.mock('@/components/Breadcrumbs', () => ({ default: () => null }));

const get = vi.mocked(axiosInstance.get);

function DashboardStub() {
    useEffect(() => {
        counts.dashboard++;
    }, []);
    return <div>dashboard</div>;
}

function mockApi() {
    get.mockImplementation(async (url: string) => {
        if (String(url).includes('/summary')) return { data: { hasSessions: false, sessions: [] } };
        return { data: { count: 1, projects: [{ _id: 'p', name: 'P', access: 'public' }] } };
    });
}

function renderPage() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: 3 } } });
    return render(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={['/projects/p']}>
                <Routes>
                    <Route path="/projects/:projectId" element={<ProjectPage />}>
                        <Route index element={<DashboardStub />} />
                    </Route>
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
}

describe('ProjectPage with the dashboard', () => {
    beforeEach(() => {
        get.mockReset();
        counts.skeleton = 0;
        counts.dashboard = 0;
    });

    it('keeps the dashboard mounted once and leaves no skeleton after the project loads', async () => {
        mockApi();
        renderPage();
        await screen.findByText('dashboard');
        await waitFor(() => expect(screen.queryByText('skeleton')).toBeNull());
        expect(counts.dashboard).toBe(1);
        expect(get.mock.calls.some(([url]) => String(url).includes('participant/'))).toBe(false);
    });
});
