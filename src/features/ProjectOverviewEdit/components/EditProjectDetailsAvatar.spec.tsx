import { projectQueries } from '@/domains/project/projectQueries';
import { IProject } from '@/domains/project/Project.model';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import EditProjectDetailsAvatar from './EditProjectDetailsAvatar';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn(() => new Promise(() => {})) } }));
vi.mock('@/domains/project/useUpdateProjectById', () => ({ default: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));
vi.mock('react-router-dom', () => ({ useParams: () => ({ projectId: 'project-1' }) }));

describe('EditProjectDetailsAvatar', () => {
    it('shows the saved value once the project loads, and cancel throws away what was typed', async () => {
        const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
        render(
            <QueryClientProvider client={client}>
                <EditProjectDetailsAvatar />
            </QueryClientProvider>
        );
        act(() => {
            client.setQueryData(projectQueries.detail('project-1').queryKey, {
                _id: 'project-1',
                avatar: 'https://example.org/a.png',
            } as IProject);
        });
        const input = await screen.findByDisplayValue('https://example.org/a.png');

        fireEvent.change(input, { target: { value: 'https://example.org/b.png' } });
        expect(screen.getByDisplayValue('https://example.org/b.png')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(screen.getByDisplayValue('https://example.org/a.png')).toBeInTheDocument();
    });

    it('clears the avatar with the clear button', async () => {
        const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
        client.setQueryData(projectQueries.detail('project-1').queryKey, {
            _id: 'project-1',
            avatar: 'https://example.org/a.png',
        } as IProject);
        render(
            <QueryClientProvider client={client}>
                <EditProjectDetailsAvatar />
            </QueryClientProvider>
        );
        const avatarBadge = screen.getByAltText('avatar').parentElement as HTMLElement;

        fireEvent.click(within(avatarBadge).getByRole('button'));

        expect(screen.queryByAltText('avatar')).not.toBeInTheDocument();
        expect(screen.getByPlaceholderText('Image URL for project avatar')).toHaveValue('');
    });
});
