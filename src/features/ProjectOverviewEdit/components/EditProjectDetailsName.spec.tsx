import { projectQueries } from '@/domains/project/projectQueries';
import { IProject } from '@/domains/project/Project.model';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import EditProjectDetailsName from './EditProjectDetailsName';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn(() => new Promise(() => {})) } }));
vi.mock('@/domains/project/useUpdateProjectById', () => ({ default: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));
vi.mock('react-router-dom', () => ({ useParams: () => ({ projectId: 'project-1' }) }));

describe('EditProjectDetailsName', () => {
    it('shows the saved value once the project loads, and cancel throws away what was typed', async () => {
        const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
        render(
            <QueryClientProvider client={client}>
                <EditProjectDetailsName />
            </QueryClientProvider>
        );
        act(() => {
            client.setQueryData(projectQueries.detail('project-1').queryKey, {
                _id: 'project-1',
                name: 'UNet tracts',
            } as IProject);
        });
        const input = await screen.findByDisplayValue('UNet tracts');

        fireEvent.change(input, { target: { value: 'Renamed' } });
        expect(screen.getByDisplayValue('Renamed')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(screen.getByDisplayValue('UNet tracts')).toBeInTheDocument();
    });
});
