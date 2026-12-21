import { projectQueries } from '@/domains/project/projectQueries';
import { IProject } from '@/domains/project/Project.model';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import EditProjectDetailsReadMe from './EditProjectDetailsReadMe';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn(() => new Promise(() => {})) } }));
vi.mock('@/domains/project/useUpdateProjectById', () => ({ default: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));
vi.mock('react-router-dom', () => ({ useParams: () => ({ projectId: 'project-1' }) }));

describe('EditProjectDetailsReadMe', () => {
    it('shows the saved value once the project loads, and cancel throws away what was typed', async () => {
        const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
        render(
            <QueryClientProvider client={client}>
                <EditProjectDetailsReadMe />
            </QueryClientProvider>
        );
        act(() => {
            client.setQueryData(projectQueries.detail('project-1').queryKey, {
                _id: 'project-1',
                readme: '# Readme',
            } as IProject);
        });
        const input = await screen.findByDisplayValue('# Readme');

        fireEvent.change(input, { target: { value: '# Edited readme' } });
        expect(screen.getByDisplayValue('# Edited readme')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(screen.getByDisplayValue('# Readme')).toBeInTheDocument();
    });
});
