import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { AxiosError } from 'axios';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import axiosInstance from '@/app/axios.config';
import OrganizationsPage from './OrganizationsPage';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/app/AuthContext.helpers', () => ({ redirectToBrainlifeLogin: vi.fn() }));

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
    vi.mocked(axiosInstance.get).mockReset();
});

it('groups organizations into Centers and Labs with links to each', async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({
        data: [
            { _id: 'l1', name: 'Pestilli lab', kind: 'lab', parent: 'c1' },
            { _id: 'c1', name: 'Imaging center', kind: 'center' },
        ],
    });
    setup();
    const centers = await screen.findByRole('region', { name: 'Centers' });
    expect(within(centers).getByRole('link', { name: 'Imaging center' })).toHaveAttribute('href', '/organizations/c1');
    const labs = screen.getByRole('region', { name: 'Labs' });
    expect(within(labs).getByRole('link', { name: 'Pestilli lab' })).toHaveAttribute('href', '/organizations/l1');
});

it('says so when the user belongs to no organization', async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({ data: [] });
    setup();
    expect(await screen.findByText(/not a member of any center or lab/)).toBeInTheDocument();
});

it('asks for a new sign-in when the token is stale', async () => {
    vi.mocked(axiosInstance.get).mockImplementation(async () => {
        throw new AxiosError('x', undefined, undefined, undefined, {
            status: 401,
            data: { message: 'UnauthorizedError: invalid signature' },
        } as never);
    });
    setup();
    expect(await screen.findByText(/Your sign-in has expired/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in again.' })).toBeInTheDocument();
});
