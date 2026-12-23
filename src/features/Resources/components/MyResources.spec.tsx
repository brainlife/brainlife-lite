import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import MyResources from './MyResources';

const { mockEnqueueSnackbar, listedResources } = vi.hoisted(() => ({
    mockEnqueueSnackbar: vi.fn(),
    listedResources: [] as { _id: string; name: string; avatar: string; gids: number[]; organization?: string }[],
}));

const authState = {
    auth: {
        payload: {
            sub: 1 as number | undefined,
            scopes: { amaretti: ['resource.create'] as string[] | undefined },
        },
    },
};

vi.mock('@/app/AuthContext', () => ({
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
            queryFn: async () => ({ count: listedResources.length, resources: listedResources }),
        }),
    },
}));

// list rows load their own stats; this spec checks which list a resource lands in
vi.mock('./ResourcesPageListItem', () => ({
    default: ({ resource }: { resource: { name: string } }) => <div>{resource.name}</div>,
}));

vi.mock('@/domains/organization/organizationQueries', () => ({
    organizationQueries: {
        list: () => ({
            queryKey: ['organization', 'list'],
            queryFn: async () => [{ _id: 'org-1', name: 'Vision Lab', kind: 'lab' }],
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
    listedResources.length = 0;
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

    it('lists an organization resource under its organization, not under Shared Resources', async () => {
        listedResources.push(
            { _id: 'org-resource', name: 'Lab Cluster', avatar: '', gids: [5], organization: 'org-1' },
            { _id: 'shared-resource', name: 'Shared Cluster', avatar: '', gids: [5] }
        );
        renderMyResources();

        expect(await screen.findByText('Vision Lab Resources (1)')).toBeInTheDocument();
        expect(screen.getByText('Shared Resources (1)')).toBeInTheDocument();
        expect(screen.getByText('Lab Cluster')).toBeInTheDocument();
        expect(screen.getByText('Shared Cluster')).toBeInTheDocument();
    });
});
