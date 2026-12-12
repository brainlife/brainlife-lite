import axiosInstance from '@/app/axios.config';
import type { IProject } from '@/domains/project/Project.model';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ProjectSidebarProcessing from './ProjectSidebarProcessing';

const authState = vi.hoisted(() => ({ value: { auth: { payload: {} as { sub?: number } } } }));

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => authState.value }));

const mockGet = vi.mocked(axiosInstance.get);

type GetResponse = ReturnType<typeof axiosInstance.get>;

/** Answers the task and rule requests separately; anything else gets an empty body. */
function mockRequests({ tasks, rules }: { tasks?: () => GetResponse; rules?: () => GetResponse }) {
    mockGet.mockImplementation((url: string) => {
        if (url.endsWith('task') && tasks) return tasks();
        if (url.endsWith('rule') && rules) return rules();
        return Promise.resolve({ data: { tasks: [], rules: [], profiles: [] } });
    });
}

function countButton(label: string) {
    return screen.getByText(label).closest('a') as HTMLElement;
}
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

    it('shows the Failed count and links it to the failed processes', async () => {
        authState.value = { auth: { payload: { sub: 7 } } };
        mockRequests({
            tasks: () =>
                Promise.resolve({
                    data: {
                        tasks: [
                            { _id: 't1', status: 'failed' },
                            { _id: 't2', status: 'running' },
                        ],
                    },
                }) as GetResponse,
        });
        renderSidebar();
        await screen.findByText('Failed');
        await waitFor(() => expect(within(countButton('Failed')).getByText('1')).toBeInTheDocument());
        expect(countButton('Failed')).toHaveAttribute('href', expect.stringContaining('status=failed'));
        expect(within(countButton('Running')).getByText('1')).toBeInTheDocument();
    });

    it('keeps loading while the rules request is pending instead of showing 0 needing action', async () => {
        authState.value = { auth: { payload: { sub: 7 } } };
        mockRequests({ rules: () => new Promise(() => {}) as GetResponse });
        renderSidebar();
        await waitFor(() => expect(mockGet).toHaveBeenCalledWith(expect.stringMatching(/task$/), expect.anything()));
        await new Promise((resolve) => setTimeout(resolve, 20));
        expect(screen.queryByText('Needs action')).not.toBeInTheDocument();
    });

    it('shows a dash instead of 0 when a count request fails', async () => {
        authState.value = { auth: { payload: { sub: 7 } } };
        mockRequests({ tasks: () => Promise.reject(new Error('boom')) as GetResponse });
        renderSidebar();
        await screen.findByText('Failed');
        expect(within(countButton('Failed')).getByText('–')).toBeInTheDocument();
        expect(within(countButton('Running')).getByText('–')).toBeInTheDocument();
        expect(within(countButton('Needs action')).getByText('0')).toBeInTheDocument();
    });
});
