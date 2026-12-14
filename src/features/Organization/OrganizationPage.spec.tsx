import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { AxiosError } from 'axios';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import axiosInstance from '@/app/axios.config';
import OrganizationPage from './OrganizationPage';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/app/AuthContext.helpers', () => ({ redirectToBrainlifeLogin: vi.fn() }));
vi.mock('@/components/DicompareEmbed', () => ({ DicompareEmbed: () => <div>view</div> }));

const refused = (status: number, message: string) =>
    new AxiosError('x', undefined, undefined, undefined, { status, data: { message } } as never);

function setup() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={['/organizations/l1']}>
                <Routes>
                    <Route path="/organizations/:organizationId" element={<OrganizationPage />} />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
}

beforeEach(() => {
    vi.mocked(axiosInstance.get).mockReset();
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
    vi.stubEnv('VITE_AUTH_API_URL', 'https://auth.test/');
});

it('names the center in the parent link', async () => {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.endsWith('organization/c1')) return { data: { _id: 'c1', name: 'Imaging center', kind: 'center' } };
        return {
            data: {
                organization: { id: 'l1', name: 'Lab', kind: 'lab', parent: 'c1' },
                can_edit: false,
                protocols: [],
            },
        };
    });
    setup();
    expect(await screen.findByRole('link', { name: 'Imaging center' })).toHaveAttribute('href', '/organizations/c1');
});

it('shows the sign-in message for a stale token, not the not-allowed text', async () => {
    vi.mocked(axiosInstance.get).mockRejectedValue(refused(401, 'UnauthorizedError: No authorization token'));
    setup();
    expect(await screen.findByText(/Your sign-in has expired/)).toBeInTheDocument();
    expect(screen.queryByText(/don't have access/)).toBeNull();
});

it('keeps the not-allowed text for a plain 401', async () => {
    vi.mocked(axiosInstance.get).mockRejectedValue(refused(401, 'Forbidden'));
    setup();
    expect(await screen.findByText(/You don't have access to this organization's protocols/)).toBeInTheDocument();
    expect(screen.queryByText(/sign-in has expired/)).toBeNull();
});
