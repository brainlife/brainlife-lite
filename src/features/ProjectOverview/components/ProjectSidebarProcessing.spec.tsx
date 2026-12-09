import axiosInstance from '@/axios.config';
import type { IProject } from '@/models/Project.model';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ProjectSidebarProcessing from './ProjectSidebarProcessing';

const authState = vi.hoisted(() => ({ value: { auth: { payload: {} as { sub?: number } } } }));

vi.mock('@/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => authState.value }));

const mockGet = vi.mocked(axiosInstance.get);
const project = { _id: 'p0000000000000000000000a', name: 'Scoped', group_id: 42 } as unknown as IProject;

function renderSidebar() {
    return render(
        <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
            <MemoryRouter>
                <ProjectSidebarProcessing project={project} />
            </MemoryRouter>
        </QueryClientProvider>
    );
}

describe('ProjectSidebarProcessing', () => {
    beforeEach(() => {
        mockGet.mockReset();
        mockGet.mockResolvedValue({ data: { tasks: [], rules: [], profiles: [] } });
    });

    it('renders nothing and requests nothing when signed out', () => {
        authState.value = { auth: { payload: {} } };
        const { container } = renderSidebar();
        expect(container).toBeEmptyDOMElement();
        expect(mockGet).not.toHaveBeenCalled();
    });

    it('shows the Processing counts and requests tasks when signed in', async () => {
        authState.value = { auth: { payload: { sub: 7 } } };
        renderSidebar();
        expect(await screen.findByText('Needs action')).toBeInTheDocument();
        expect(mockGet).toHaveBeenCalled();
    });
});
