import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { AxiosError } from 'axios';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import axiosInstance from '@/app/axios.config';
import OrganizationsPage from './OrganizationsPage';

const authState = vi.hoisted(() => ({ value: { auth: { payload: {} as object } } }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => authState.value }));
vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/app/AuthContext.helpers', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@/app/AuthContext.helpers')>()),
    redirectToBrainlifeLogin: vi.fn(),
}));

function setup() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
        <QueryClientProvider client={client}>
            <MemoryRouter>
                <OrganizationsPage />
            </MemoryRouter>
        </QueryClientProvider>
    );
}

beforeEach(() => {
    authState.value = { auth: { payload: { id: '7' } } };
    vi.mocked(axiosInstance.get).mockReset();
});

it('lists each center with its labs under it, and other labs on their own', async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({
        data: [
            { _id: 'l1', name: 'Pestilli lab', kind: 'lab', parent: 'c1' },
            { _id: 'c1', name: 'Imaging center', kind: 'center' },
            { _id: 'l2', name: 'Other lab', kind: 'lab', parent: 'c9' },
        ],
    });
    setup();
    const centers = await screen.findByRole('region', { name: 'Imaging centers and their labs' });
    expect(within(centers).getByRole('link', { name: 'Imaging center' })).toHaveAttribute('href', '/organizations/c1');
    expect(within(centers).getByRole('link', { name: 'Pestilli lab' })).toHaveAttribute('href', '/organizations/l1');
    const labs = screen.getByRole('region', { name: 'Labs' });
    expect(within(labs).getByRole('link', { name: 'Other lab' })).toHaveAttribute('href', '/organizations/l2');
});

it('says so when the user belongs to no organization', async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({ data: [] });
    setup();
    expect(await screen.findByText(/not a member of any center or lab/)).toBeInTheDocument();
});

it('asks for a new sign-in when the token is stale', async () => {
    vi.mocked(axiosInstance.get).mockImplementation(async () => {
        throw new AxiosError('x', undefined, undefined, undefined, {
            status: 500,
            data: { message: 'UnauthorizedError: invalid signature' },
        } as never);
    });
    setup();
    expect(await screen.findByText(/Your sign-in has expired/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in again.' })).toBeInTheDocument();
});

it("shows the viewer's role on each row, platform administrators without a role included", async () => {
    authState.value = { auth: { payload: { id: '7', scopes: { warehouse: ['admin'] } } } };
    vi.mocked(axiosInstance.get).mockResolvedValue({
        data: [
            { _id: 'c1', name: 'Imaging center', kind: 'center', roles: [{ role: 'admin', members: ['7'] }] },
            { _id: 'l1', name: 'Lab A', kind: 'lab', roles: [{ role: 'member', members: ['7'] }] },
            { _id: 'l2', name: 'Lab B', kind: 'lab', roles: [] },
        ],
    });
    setup();
    expect(await screen.findByText('You: center director')).toBeInTheDocument();
    expect(screen.getByText('You: lab member')).toBeInTheDocument();
    expect(screen.getByText('You: platform administrator')).toBeInTheDocument();
});
