import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import MyDatatypes from './MyDatatypes';

const { mockEnqueueSnackbar, mockCreateDatatype } = vi.hoisted(() => ({
    mockEnqueueSnackbar: vi.fn(),
    mockCreateDatatype: vi.fn(),
}));

const authState = {
    auth: {
        payload: {
            sub: 1 as number | undefined,
            scopes: { warehouse: ['datatype.create'] as string[] | undefined },
        },
    },
};

vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => authState,
}));

vi.mock('notistack', () => ({
    useSnackbar: () => ({ enqueueSnackbar: mockEnqueueSnackbar }),
}));

vi.mock('@/hooks/datatypeQueries', () => ({
    datatypeQueries: {
        mine: () => ({
            queryKey: ['datatypes', 'mine'],
            queryFn: async () => [],
        }),
        visualizers: () => ({
            queryKey: ['datatypes', 'visualizers'],
            queryFn: async () => [{ _id: 'file-viewer', ui: 'raw', name: 'File Viewer' }],
        }),
    },
}));

vi.mock('@/hooks/useCreateDatatype', () => ({
    default: () => ({ mutate: mockCreateDatatype, isPending: false }),
}));

function renderMyDatatypes(initialEntry = '/datatypes?scope=mine') {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    function Wrapper({ children }: PropsWithChildren) {
        return (
            <QueryClientProvider client={queryClient}>
                <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>
            </QueryClientProvider>
        );
    }

    return render(<MyDatatypes />, { wrapper: Wrapper });
}

afterEach(() => {
    cleanup();
    mockEnqueueSnackbar.mockClear();
    mockCreateDatatype.mockClear();
    authState.auth.payload.sub = 1;
    authState.auth.payload.scopes.warehouse = ['datatype.create'];
});

describe('MyDatatypes', () => {
    it('shows New Datatype for users with datatype.create', async () => {
        renderMyDatatypes();

        expect(await screen.findByRole('button', { name: 'New Datatype' })).toBeInTheDocument();
    });

    it('hides New Datatype without datatype.create', async () => {
        authState.auth.payload.scopes.warehouse = ['admin'];
        renderMyDatatypes();

        expect(await screen.findByText('My Datatypes')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'New Datatype' })).not.toBeInTheDocument();
    });

    it('creates a datatype from the New Datatype button', async () => {
        renderMyDatatypes();

        fireEvent.click(await screen.findByRole('button', { name: 'New Datatype' }));
        fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), { target: { value: ' neuro/anat/t1w ' } });
        fireEvent.change(screen.getByRole('textbox', { name: 'Description' }), { target: { value: ' T1 weighted ' } });
        const createButton = screen.getByRole('button', { name: 'Create datatype' });
        await waitFor(() => expect(createButton).toBeEnabled());
        fireEvent.click(createButton);

        expect(mockCreateDatatype).toHaveBeenCalledWith(
            {
                name: 'neuro/anat/t1w',
                desc: 'T1 weighted',
                admins: ['1'],
                files: [],
                datatype_tags: [],
                uis: ['file-viewer'],
                samples: [],
                validator: '',
                validator_branch: '',
                groupAnalysis: false,
            },
            expect.any(Object)
        );
    });

    it('opens the create dialog from the sidenav new=true link', async () => {
        renderMyDatatypes('/datatypes?scope=mine&new=true');

        expect(await screen.findByRole('heading', { name: 'Create datatype' })).toBeInTheDocument();
        expect(mockEnqueueSnackbar).not.toHaveBeenCalled();
    });

    it('does not open the create dialog from new=true without datatype.create', async () => {
        authState.auth.payload.scopes.warehouse = undefined;
        renderMyDatatypes('/datatypes?scope=mine&new=true');

        await waitFor(() => {
            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'You do not have permission to create a datatype',
            });
        });
        expect(screen.queryByRole('heading', { name: 'Create datatype' })).not.toBeInTheDocument();
    });
});
