import { taskQueries } from '@/domains/task/taskQueries';
import { ITask } from '@/domains/instance/Instance.model';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import ProjectAnalysisListItemModalEdit from './ProjectAnalysisListItemModalEdit';

const mockMutate = vi.fn();
vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn(() => new Promise(() => {})) } }));
vi.mock('@/domains/task/useUpdateTaskById', () => ({ default: () => ({ mutate: mockMutate, isPending: false }) }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));

const task = (name: string, desc: string) => ({ _id: 'task-1', name, desc }) as ITask;

function renderModal() {
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
    render(
        <QueryClientProvider client={client}>
            <ProjectAnalysisListItemModalEdit taskId="task-1" isOpen onClose={vi.fn()} />
        </QueryClientProvider>
    );
    return (data: ITask) =>
        act(() => {
            client.setQueryData(taskQueries.detail('task-1').queryKey, data);
        });
}

describe('ProjectAnalysisListItemModalEdit', () => {
    it('fills the form with the analysis once it loads', async () => {
        const loadTask = renderModal();
        loadTask(task('Tractography', 'Whole brain'));

        expect(await screen.findByDisplayValue('Tractography')).toBeInTheDocument();
        expect(screen.getByLabelText('Description')).toHaveValue('Whole brain');
    });

    it('keeps what the user typed when the analysis changes on the server, and saves it', async () => {
        const loadTask = renderModal();
        loadTask(task('Tractography', 'Whole brain'));
        fireEvent.change(await screen.findByDisplayValue('Tractography'), { target: { value: 'Tracts v2' } });

        loadTask(task('Renamed elsewhere', 'Whole brain'));
        fireEvent.click(screen.getByRole('button', { name: 'Save' }));

        expect(screen.getByLabelText(/Name/)).toHaveValue('Tracts v2');
        expect(mockMutate).toHaveBeenCalledWith(
            { _id: 'task-1', name: 'Tracts v2', desc: 'Whole brain' },
            expect.anything()
        );
    });

    it('keeps and saves an edited description', async () => {
        mockMutate.mockClear();
        const loadTask = renderModal();
        loadTask(task('Tractography', 'Whole brain'));
        await screen.findByDisplayValue('Tractography');
        fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Left hemisphere' } });

        fireEvent.click(screen.getByRole('button', { name: 'Save' }));

        expect(screen.getByLabelText('Description')).toHaveValue('Left hemisphere');
        expect(mockMutate).toHaveBeenCalledWith(
            { _id: 'task-1', name: 'Tractography', desc: 'Left hemisphere' },
            expect.anything()
        );
    });
});
