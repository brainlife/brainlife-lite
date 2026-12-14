import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import axiosInstance from '@/app/axios.config';
import ProtocolEditPage from './ProtocolEditPage';

const snack = vi.hoisted(() => ({ enqueueSnackbar: vi.fn() }));
vi.mock('notistack', () => ({ useSnackbar: () => snack }));
vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));

function setup(canEdit = true) {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.endsWith('organization/c1')) return { data: { _id: 'c1', name: 'Imaging center', kind: 'center' } };
        if (url.endsWith('protocol/p1')) {
            return {
                data: { _id: 'p1', name: 'Prisma', current_version: 2, can_edit: canEdit, version: { version: 2 } },
            };
        }
        return {
            data: {
                organization: { id: 'l1', name: 'Our lab', kind: 'lab', parent: 'c1' },
                can_edit: true,
                protocols: [],
            },
        };
    });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    render(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={['/organizations/l1/protocols/p1']}>
                <Routes>
                    <Route path="/organizations/:organizationId/protocols/:protocolId" element={<ProtocolEditPage />} />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
    return { invalidate };
}

beforeEach(() => {
    vi.mocked(axiosInstance.get).mockReset();
    snack.enqueueSnackbar.mockReset();
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
    vi.stubEnv('VITE_AUTH_API_URL', 'https://auth.test/');
    vi.stubEnv('VITE_DICOMPARE_URL', '/dicompare/');
});

it('shows the breadcrumb, a back link and the embedded dicompare for the protocol', async () => {
    setup();
    const frame = (await screen.findByTitle('dicompare')) as HTMLIFrameElement;
    expect(frame.getAttribute('src')).toMatch(/workspace\?brainlife=.*&protocol=p1&embed=1&theme=(light|dark)$/);
    expect(await screen.findByRole('link', { name: 'Imaging center' })).toHaveAttribute('href', '/organizations/c1');
    expect(screen.getByText('Prisma v2')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Protocols' })).toHaveAttribute('href', '/organizations/l1');
});

it('refreshes protocols and says the version when dicompare saves', async () => {
    const { invalidate } = setup();
    const frame = (await screen.findByTitle('dicompare')) as HTMLIFrameElement;
    act(() => {
        window.dispatchEvent(
            new MessageEvent('message', {
                data: { type: 'dicompare:saved', protocol: 'p1', version: 3 },
                origin: window.location.origin,
                source: frame.contentWindow as Window,
            })
        );
    });
    expect(snack.enqueueSnackbar).toHaveBeenCalledWith('Saved as version 3', { variant: 'success' });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['protocol'] });
});

it('does not open dicompare for a viewer who cannot edit', async () => {
    setup(false);
    expect(await screen.findByText(/can't edit this protocol/)).toBeInTheDocument();
    expect(screen.queryByTitle('dicompare')).toBeNull();
});
