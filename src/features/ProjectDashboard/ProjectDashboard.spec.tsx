import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/app/axios.config';
import ProjectDashboard from './ProjectDashboard';

const authState = vi.hoisted(() => ({ value: { auth: { payload: {} as { sub?: number } } } }));

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => authState.value }));
vi.mock('./components/ProjectResourceCards', () => ({ default: () => <div>resource cards</div> }));
vi.mock('./components/CardParticipants', () => ({ default: () => <div>participants card</div> }));

const mockGet = vi.mocked(axiosInstance.get);
const project = {
    _id: 'p',
    name: 'P',
    readme: 'About text',
    stats: { datasets: { subject_count: 7 } },
    relatedPapers: [],
};

function mockApi(summaryResponse: 'ok' | 'null' | 'error') {
    mockGet.mockImplementation(async (url: string) => {
        const requestUrl = String(url);
        if (requestUrl.includes('/summary')) {
            if (summaryResponse === 'error')
                throw new AxiosError('500', '500', undefined, undefined, { status: 500 } as never);
            if (summaryResponse === 'null')
                throw new AxiosError('404', '404', undefined, undefined, { status: 404 } as never);
            return { data: { version: 1 } };
        }
        return { data: project };
    });
}

function renderPage(projectData: object = project) {
    // the summary query sets its own retry for a 500, so only the delay between retries can be turned off
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, retryDelay: 0 } } });
    client.setQueryData(['projects', 'details', 'p'], projectData);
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
    it('hides the protocol and compliance card from non-members of a public project', async () => {
        mockApi('ok');
        authState.value = { auth: { payload: { sub: 9 } } };
        renderPage({
            ...project,
            access: 'public',
            admins: ['1'],
            members: [],
            guests: [],
            protocols: [{ label: 'A', protocol: 'a', version: 1 }],
        });
        expect(await screen.findByText('resource cards')).toBeInTheDocument();
        expect(mockGet.mock.calls.some(([url]) => String(url).includes('compliance'))).toBe(false);
        expect(screen.queryByRole('region', { name: 'Protocol and compliance' })).not.toBeInTheDocument();
    });

    beforeEach(() => {
        mockGet.mockReset();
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

    it('renders the participants card whether or not the summary loads', async () => {
        mockApi('null');
        renderPage();
        expect(await screen.findByText('participants card')).toBeInTheDocument();
    });

    it('renders the resource cards without an alert when the summary resolves to null', async () => {
        mockApi('null');
        renderPage();
        expect(await screen.findByText('resource cards')).toBeInTheDocument();
        expect(screen.queryByText('Dashboard unavailable')).not.toBeInTheDocument();
    });
});
