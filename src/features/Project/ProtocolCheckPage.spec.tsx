import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import ProtocolCheckPage from './ProtocolCheckPage';

const snack = vi.hoisted(() => ({ enqueueSnackbar: vi.fn() }));
const authState = vi.hoisted(() => ({ value: { auth: { payload: { sub: 1 } } } as object }));
vi.mock('notistack', () => ({ useSnackbar: () => snack }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => authState.value }));
vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));

function setup(project: object) {
    const full = {
        _id: 'p',
        name: 'My project',
        admins: [],
        members: [],
        guests: [],
        protocols: [{ label: '3T base', protocol: 'pr1', version: 2 }],
        ...project,
    };
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(['projects', 'details', 'p'], full);
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    render(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={['/projects/p/protocols/3T%20base/check']}>
                <Routes>
                    <Route path="/projects/:projectId/protocols/:label/check" element={<ProtocolCheckPage />} />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
    return { invalidate };
}

beforeEach(() => {
    snack.enqueueSnackbar.mockReset();
    authState.value = { auth: { payload: { sub: 1 } } };
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
    vi.stubEnv('VITE_DICOMPARE_URL', '/dicompare/');
});

it('embeds dicompare for the visit type, with project, label and version', async () => {
    setup({ members: ['1'] });
    const frame = (await screen.findByTitle('dicompare')) as HTMLIFrameElement;
    expect(frame.getAttribute('src')).toMatch(
        /&protocol=pr1&project=p&label=3T%20base&version=2&embed=1&theme=(light|dark)$/
    );
    expect(screen.getByRole('link', { name: 'My project' })).toHaveAttribute('href', '/projects/p');
    expect(screen.getByRole('link', { name: 'Protocol and compliance' })).toHaveAttribute('href', '/projects/p');
});

it('refreshes compliance and says the status when a report is saved', async () => {
    const { invalidate } = setup({ admins: ['1'] });
    const frame = (await screen.findByTitle('dicompare')) as HTMLIFrameElement;
    act(() => {
        window.dispatchEvent(
            new MessageEvent('message', {
                data: { type: 'dicompare:report-saved', report: 'r1', status: 'flagged' },
                origin: window.location.origin,
                source: frame.contentWindow as Window,
            })
        );
    });
    expect(snack.enqueueSnackbar).toHaveBeenCalledWith(
        'Report saved: flagged',
        expect.objectContaining({ variant: 'success' })
    );
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['compliance', 'p'] });
});

it('refuses guests and unknown visit types', async () => {
    setup({ guests: ['1'] });
    expect(await screen.findByText(/can't check sessions/)).toBeInTheDocument();
    expect(screen.queryByTitle('dicompare')).toBeNull();
});

it('refuses a visit type the project does not have', async () => {
    setup({ admins: ['1'], protocols: [] });
    expect(await screen.findByText(/no such visit type/)).toBeInTheDocument();
});
