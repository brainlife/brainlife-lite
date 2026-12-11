import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import MyResources from './MyResources';

const { mockEnqueueSnackbar } = vi.hoisted(() => ({
    mockEnqueueSnackbar: vi.fn(),
}));

const authState = {
    auth: {
        payload: {
            sub: 1 as number | undefined,
            scopes: { amaretti: ['resource.create'] as string[] | undefined },
        },
    },
};

vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => authState,
}));

vi.mock('notistack', () => ({
    enqueueSnackbar: mockEnqueueSnackbar,
    useSnackbar: () => ({ enqueueSnackbar: mockEnqueueSnackbar }),
}));

vi.mock('@/domains/resource/resourceQueries', () => ({
    resourceQueries: {
        all: () => ['resources'],
        list: () => ({
            queryKey: ['resources'],
            queryFn: async () => ({ count: 0, resources: [] }),
        }),
    },
}));

function renderMyResources(initialEntry = '/resources?scope=mine') {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    function Wrapper({ children }: PropsWithChildren) {
        return (
            <QueryClientProvider client={queryClient}>
                <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>
            </QueryClientProvider>
        );
    }

    return render(<MyResources />, { wrapper: Wrapper });
}

afterEach(() => {
    cleanup();
    mockEnqueueSnackbar.mockClear();
    authState.auth.payload.sub = 1;
    authState.auth.payload.scopes.amaretti = ['resource.create'];
});

describe('MyResources', () => {
    it('shows New Resource for users with resource.create', async () => {
        renderMyResources();

        expect(await screen.findByRole('button', { name: 'Resource' })).toBeInTheDocument();
    });

    it('hides New Resource without resource.create', async () => {
        authState.auth.payload.scopes.amaretti = ['admin'];
        renderMyResources();

        expect(await screen.findByText('My Resources')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Resource' })).not.toBeInTheDocument();
    });

    it('does not open the create dialog from new=true without resource.create', async () => {
        authState.auth.payload.scopes.amaretti = undefined;
        renderMyResources('/resources?scope=mine&new=true');

        await waitFor(() => {
            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'You do not have permission to register a resource',
            });
        });
        expect(screen.queryByRole('heading', { name: /Create New Resource/ })).not.toBeInTheDocument();
    });
});
