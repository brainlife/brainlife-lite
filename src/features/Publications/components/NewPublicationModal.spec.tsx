import theme from '@/app/theme';
import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import NewPublicationModal from './NewPublicationModal';

const { createPublication } = vi.hoisted(() => ({
    createPublication: vi.fn(),
}));

vi.mock('@/app/AuthContext', () => ({
    useAuth: () => ({
        auth: {
            jwt: 'token',
            payload: { sub: 101 },
        },
    }),
}));

vi.mock('notistack', () => ({
    enqueueSnackbar: vi.fn(),
    useSnackbar: () => ({ enqueueSnackbar: vi.fn() }),
}));

vi.mock('@/domains/publication/useCreatePublication', () => ({
    default: () => ({ mutate: createPublication, isPending: false }),
}));

vi.mock('@/app/axios.config', () => ({
    default: {
        get: vi.fn(async (url: string) => {
            if (String(url).includes('profile')) {
                return {
                    data: {
                        count: 1,
                        profiles: [{ sub: 101, fullname: 'Ada Author', email: 'ada@example.com' }],
                    },
                };
            }
            return { data: {} };
        }),
    },
}));

function renderModal() {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    function Wrapper({ children }: PropsWithChildren) {
        return (
            <QueryClientProvider client={queryClient}>
                <MemoryRouter>
                    <ThemeProvider theme={theme}>{children}</ThemeProvider>
                </MemoryRouter>
            </QueryClientProvider>
        );
    }

    const view = render(<NewPublicationModal isOpen onClose={vi.fn()} projectId="project-1" />, { wrapper: Wrapper });
    const rerenderOpen = (isOpen: boolean) =>
        view.rerender(<NewPublicationModal isOpen={isOpen} onClose={vi.fn()} projectId="project-1" />);
    return { ...view, rerenderOpen };
}

describe('NewPublicationModal authors', () => {
    beforeEach(() => {
        createPublication.mockReset();
    });

    it('requires at least one author before creating a publication', async () => {
        renderModal();

        fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), { target: { value: 'Study' } });
        fireEvent.change(screen.getByRole('textbox', { name: 'Description' }), {
            target: { value: 'About the study' },
        });

        expect(await screen.findByText('Ada Author')).toBeInTheDocument();
        const createButton = screen.getByRole('button', { name: 'Create publication' });
        expect(createButton).toBeEnabled();

        const authorChip = screen.getByText('Ada Author').closest('.MuiChip-root');
        fireEvent.click(authorChip!.querySelector('.MuiChip-deleteIcon')!);

        expect(createButton).toBeDisabled();
        expect(screen.getByText('At least one author is required')).toBeInTheDocument();

        fireEvent.submit(document.querySelector('form')!);
        expect(createPublication).not.toHaveBeenCalled();
    });

    it('creates a publication with the selected author', async () => {
        renderModal();

        fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), { target: { value: 'Study' } });
        fireEvent.change(screen.getByRole('textbox', { name: 'Description' }), {
            target: { value: 'About the study' },
        });
        expect(await screen.findByText('Ada Author')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Create publication' }));

        await waitFor(() =>
            expect(createPublication).toHaveBeenCalledWith(
                expect.objectContaining({
                    name: 'Study',
                    desc: 'About the study',
                    project: 'project-1',
                    authors: ['101'],
                }),
                expect.any(Object)
            )
        );
    });

    it('keeps the signed-in author after a submit that fails validation', async () => {
        renderModal();
        expect(await screen.findByText('Ada Author')).toBeInTheDocument();

        fireEvent.submit(document.querySelector('form')!);

        expect(screen.getByText('Ada Author')).toBeInTheDocument();
        expect(screen.queryByText('At least one author is required')).not.toBeInTheDocument();
    });

    it('starts with the signed-in author again after cancel and reopen', async () => {
        const { rerenderOpen } = renderModal();
        const authorChip = (await screen.findByText('Ada Author')).closest('.MuiChip-root');
        fireEvent.click(authorChip!.querySelector('.MuiChip-deleteIcon')!);
        expect(screen.queryByText('Ada Author')).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        rerenderOpen(false);
        rerenderOpen(true);

        expect(await screen.findByText('Ada Author')).toBeInTheDocument();
    });
});
