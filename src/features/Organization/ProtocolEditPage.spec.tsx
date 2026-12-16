import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import { AxiosError } from 'axios';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import axiosInstance from '@/app/axios.config';
import ProtocolEditPage from './ProtocolEditPage';

const snack = vi.hoisted(() => ({ enqueueSnackbar: vi.fn() }));
vi.mock('notistack', () => ({ useSnackbar: () => snack }));
vi.mock('@/app/AuthContext.helpers', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@/app/AuthContext.helpers')>()),
    redirectToBrainlifeLogin: vi.fn(),
}));
vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));

let currentVersion = 2;

function setup(
    canEdit = true,
    owner: object = { kind: 'organization', id: 'l1' },
    path = '/organizations/l1/protocols/p1'
) {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.endsWith('organization/c1')) return { data: { _id: 'c1', name: 'Imaging center', kind: 'center' } };
        if (url.endsWith('/project')) {
            return {
                data: { count: 1, projects: [{ _id: 'j1', name: 'My project', admins: [], members: [], guests: [] }] },
            };
        }
        if (url.endsWith('protocol/p1')) {
            return {
                data: {
                    _id: 'p1',
                    name: 'Prisma',
                    owner,
                    current_version: currentVersion,
                    can_edit: canEdit,
                    version: { version: currentVersion },
                },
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
            <MemoryRouter initialEntries={[path]}>
                <Routes>
                    <Route path="/organizations/:organizationId/protocols/:protocolId" element={<ProtocolEditPage />} />
                    <Route path="/projects/:projectId/protocols/edit/:protocolId" element={<ProtocolEditPage />} />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
    return { invalidate };
}

beforeEach(() => {
    currentVersion = 2;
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

it('edits a project-owned protocol under a project breadcrumb', async () => {
    setup(true, { kind: 'project', id: 'j1' }, '/projects/j1/protocols/edit/p1');
    expect(await screen.findByTitle('dicompare')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'My project' })).toHaveAttribute('href', '/projects/j1');
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute(
        'href',
        '/projects/j1/settings?section=protocols'
    );
    expect(screen.getByText('Prisma v2')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Protocols' })).toHaveAttribute(
        'href',
        '/projects/j1/settings?section=protocols'
    );
});

it('shows the breadcrumb text as written, not title-cased', async () => {
    setup(true, { kind: 'project', id: 'j1' }, '/projects/j1/protocols/edit/p1');
    const link = await screen.findByRole('link', { name: 'Protocols' });
    expect(getComputedStyle(link).textTransform).toBe('none');
});

it('redirects to the right organization when the link names another one', async () => {
    setup(true, { kind: 'organization', id: 'l1' }, '/organizations/other/protocols/p1');
    expect(await screen.findByTitle('dicompare')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Protocols' })).toHaveAttribute('href', '/organizations/l1');
});

it('asks for a new sign-in on a stale token', async () => {
    vi.mocked(axiosInstance.get).mockImplementation(async () => {
        throw new AxiosError('x', undefined, undefined, undefined, {
            status: 401,
            data: { message: 'UnauthorizedError: invalid signature' },
        } as never);
    });
    render(
        <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
            <MemoryRouter initialEntries={['/organizations/l1/protocols/p1']}>
                <Routes>
                    <Route path="/organizations/:organizationId/protocols/:protocolId" element={<ProtocolEditPage />} />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
    expect(await screen.findByText(/Your sign-in has expired/)).toBeInTheDocument();
});

it('keeps the same frame, unreloaded, when a save moves the protocol to a new version', async () => {
    setup();
    const frame = (await screen.findByTitle('dicompare')) as HTMLIFrameElement;
    const src = frame.getAttribute('src');
    currentVersion = 3;
    act(() => {
        window.dispatchEvent(
            new MessageEvent('message', {
                data: { type: 'dicompare:saved', protocol: 'p1', version: 3 },
                origin: window.location.origin,
                source: frame.contentWindow as Window,
            })
        );
    });
    expect(await screen.findByText('Prisma v3')).toBeInTheDocument();
    const after = screen.getByTitle('dicompare');
    expect(after).toBe(frame);
    expect(after.getAttribute('src')).toBe(src);
    expect(src).not.toContain('version=');
});
