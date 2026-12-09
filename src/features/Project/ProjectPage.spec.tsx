import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { useEffect } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/axios.config';
import useDashboardControls from '@features/ProjectDashboard/hooks/useDashboardControls';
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
    const controls = useDashboardControls('p');
    useEffect(() => {
        counts.dashboard++;
    }, []);
    return <div>dashboard {controls.participantsAvailable ? 'with' : 'without'} participants</div>;
}

function mockApi(publishParticipantsInfo: boolean) {
    get.mockImplementation(async (url: string) => {
        const u = String(url);
        if (u.includes('participant/')) {
            if (!publishParticipantsInfo) throw { isAxiosError: true, response: { status: 401 } };
            return { data: { columns: { age: {} }, subjects: [{ subject: '01', age: 20 }] } };
        }
        if (u.includes('/summary')) return { data: { hasSessions: false, sessions: [] } };
        return { data: { count: 1, projects: [{ _id: 'p', name: 'P', access: 'public', publishParticipantsInfo }] } };
    });
}

const requestCount = (fragment: string) => get.mock.calls.filter(([url]) => String(url).includes(fragment)).length;
const participantRequests = () => requestCount('participant/');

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

    it('never requests participants for a signed-out viewer when they are not published', async () => {
        mockApi(false);
        renderPage();
        await screen.findByText('dashboard without participants');
        await waitFor(() => expect(screen.queryByText('skeleton')).toBeNull());
        await waitFor(() => expect(requestCount('/summary')).toBeGreaterThan(0));
        expect(participantRequests()).toBe(0);
        expect(counts.dashboard).toBe(1);
    });

    it('requests published participants once and keeps the dashboard mounted', async () => {
        mockApi(true);
        renderPage();
        await screen.findByText('dashboard without participants');
        const skeletonsBeforeDashboard = counts.skeleton;
        await screen.findByText('dashboard with participants');
        expect(participantRequests()).toBe(1);
        expect(counts.dashboard).toBe(1);
        expect(counts.skeleton).toBe(skeletonsBeforeDashboard);
        await waitFor(() => expect(screen.queryByText('skeleton')).toBeNull());
    });
});
