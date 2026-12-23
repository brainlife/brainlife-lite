import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { AxiosError } from 'axios';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import axiosInstance from '@/app/axios.config';
import OrganizationPage from './OrganizationPage';

const authState = vi.hoisted(() => ({ value: { auth: { payload: {} as object } } }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => authState.value }));
vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/app/AuthContext.helpers', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@/app/AuthContext.helpers')>()),
    redirectToBrainlifeLogin: vi.fn(),
}));
vi.mock('./components/OrganizationPipelines', () => ({ default: () => <div>pipelines content</div> }));
vi.mock('@/ui/DicompareEmbed', () => ({ DicompareEmbed: () => <div>view</div> }));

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
    authState.value = { auth: { payload: { id: '7' } } };
    vi.mocked(axiosInstance.get).mockReset();
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
    vi.stubEnv('VITE_AUTH_API_URL', 'https://auth.test/');
});

it('names the center in the parent link', async () => {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.endsWith('/summary')) throw refused(401, 'not allowed to read this summary');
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

it("shows the viewer's role in the lab and in its center", async () => {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.endsWith('/summary')) throw refused(401, 'not allowed to read this summary');
        if (url.endsWith('organization/c1')) {
            return {
                data: { _id: 'c1', name: 'Imaging center', kind: 'center', roles: [{ role: 'admin', members: ['7'] }] },
            };
        }
        if (url.endsWith('organization/l1')) {
            return { data: { _id: 'l1', name: 'Lab', kind: 'lab', roles: [{ role: 'member', members: ['7'] }] } };
        }
        return {
            data: {
                organization: { id: 'l1', name: 'Lab', kind: 'lab', parent: 'c1' },
                can_edit: false,
                protocols: [],
            },
        };
    });
    setup();
    expect(await screen.findByText('You: lab member · center director')).toBeInTheDocument();
});

it('shows a platform administrator without a role as such', async () => {
    authState.value = { auth: { payload: { id: '7', scopes: { warehouse: ['admin'] } } } };
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.endsWith('/summary')) throw refused(401, 'not allowed to read this summary');
        if (url.endsWith('organization/l1')) return { data: { _id: 'l1', name: 'Lab', kind: 'lab', roles: [] } };
        return {
            data: { organization: { id: 'l1', name: 'Lab', kind: 'lab', parent: null }, can_edit: true, protocols: [] },
        };
    });
    setup();
    expect(await screen.findByText('You: platform administrator')).toBeInTheDocument();
});

it('shows the center role on a lab page when the lab lookup is refused', async () => {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.endsWith('/summary')) throw refused(401, 'not allowed to read this summary');
        if (url.endsWith('organization/c1')) {
            return {
                data: { _id: 'c1', name: 'Imaging center', kind: 'center', roles: [{ role: 'admin', members: ['7'] }] },
            };
        }
        if (url.endsWith('organization/l1')) throw refused(403, 'Forbidden');
        return {
            data: {
                organization: { id: 'l1', name: 'Lab', kind: 'lab', parent: 'c1' },
                can_edit: false,
                protocols: [],
            },
        };
    });
    setup();
    expect(await screen.findByText('You: center director')).toBeInTheDocument();
});

it('shows the sign-in message when auth answers a stale token with 500', async () => {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.endsWith('/summary')) throw refused(401, 'not allowed to read this summary');
        if (url.includes('organization/')) throw refused(500, 'UnauthorizedError: invalid signature');
        return {
            data: {
                organization: { id: 'l1', name: 'Lab', kind: 'lab', parent: 'c1' },
                can_edit: false,
                protocols: [],
            },
        };
    });
    setup();
    expect(await screen.findByText(/Your sign-in has expired/)).toBeInTheDocument();
});

const metrics = {
    projects: 2,
    datasets: { count: 3, size: 3_000_000, subjects_summed: 2, datatypes: [] },
    app_runs: { native: 1, bids_app: 0, total: 1 },
    compute_hours: 4.5,
    compute_by_resource: [{ name: 'Cluster', hours: 4.5 }],
    jobs: { requested: 0, running: 1, finished: 5, failed: 2, stopped: 0 },
    last_activity: null,
    sessions: { total: 3, passed: 2, flagged: 1, accepted: 0, rejected: 0 },
    last_session: '2026-12-10T00:00:00Z',
    visit_types: { total: 2, older: 1 },
    projects_with_flags: 1,
};

it('opens on the overview for someone who may read the summary, with the Protocols tab beside it', async () => {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.endsWith('/summary')) {
            return {
                data: {
                    organization: { id: 'l1', name: 'Lab', kind: 'lab', parent: null },
                    totals: metrics,
                    rows: [{ kind: 'project', id: 'p1', name: 'Aging cohort', admins: ['labpi'], ...metrics }],
                    apps: [{ app: 'a1', name: 'FreeSurfer', runs: 7 }],
                },
            };
        }
        if (url.endsWith('organization/l1')) return { data: { _id: 'l1', name: 'Lab', kind: 'lab', roles: [] } };
        return {
            data: { organization: { id: 'l1', name: 'Lab', kind: 'lab', parent: null }, can_edit: true, protocols: [] },
        };
    });
    setup();
    expect(await screen.findByText('Scan sessions checked')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Overview' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Protocols' })).toBeInTheDocument();
    expect(
        screen.getByText('2 failed jobs · 1 flagged session to review · 1 visit type on an older protocol version')
    ).toBeInTheDocument();
    expect(screen.getByText('FreeSurfer')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Aging cohort' })).toHaveAttribute('href', '/projects/p1');
});

it('shows only the Protocols tab when the summary is refused', async () => {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.endsWith('/summary')) throw refused(401, 'not allowed to read this summary');
        if (url.endsWith('organization/l1')) return { data: { _id: 'l1', name: 'Lab', kind: 'lab', roles: [] } };
        return {
            data: {
                organization: { id: 'l1', name: 'Lab', kind: 'lab', parent: null },
                can_edit: false,
                protocols: [],
            },
        };
    });
    setup();
    expect(await screen.findByText('No protocols yet.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Overview' })).toBeNull();
});

it('shows Protocols while the summary is still loading, with the Overview tab ready', async () => {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.endsWith('/summary')) return new Promise(() => {});
        if (url.endsWith('organization/l1')) return { data: { _id: 'l1', name: 'Lab', kind: 'lab', roles: [] } };
        return {
            data: {
                organization: { id: 'l1', name: 'Lab', kind: 'lab', parent: null },
                can_edit: false,
                protocols: [],
            },
        };
    });
    setup();
    expect(await screen.findByText('No protocols yet.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Overview' })).toBeInTheDocument();
});

it('shows the sign-in message when the summary is refused for a stale token', async () => {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.endsWith('/summary')) throw refused(401, 'UnauthorizedError: jwt expired');
        if (url.endsWith('organization/l1')) return { data: { _id: 'l1', name: 'Lab', kind: 'lab', roles: [] } };
        return {
            data: {
                organization: { id: 'l1', name: 'Lab', kind: 'lab', parent: null },
                can_edit: false,
                protocols: [],
            },
        };
    });
    setup();
    expect(await screen.findByText(/Your sign-in has expired/)).toBeInTheDocument();
});

it('shows where the lab sits, with names from warehouse, and what the page covers', async () => {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.endsWith('/summary')) throw refused(401, 'not allowed to read this summary');
        if (url.endsWith('organization/c1')) throw refused(403, 'Forbidden');
        if (url.endsWith('/path')) {
            return {
                data: {
                    path: [
                        { id: 'c1', name: 'UT Imaging Center', kind: 'center', can_open: false },
                        { id: 'l1', name: 'Lab', kind: 'lab', can_open: true },
                    ],
                },
            };
        }
        return {
            data: {
                organization: { id: 'l1', name: 'Lab', kind: 'lab', parent: 'c1' },
                can_edit: false,
                protocols: [],
            },
        };
    });
    setup();
    const trail = await screen.findByRole('navigation', { name: 'Where you are' });
    expect(within(trail).getByRole('link', { name: 'Organizations' })).toHaveAttribute('href', '/organizations');
    expect(within(trail).queryByRole('link', { name: 'UT Imaging Center' })).toBeNull();
    expect(screen.getAllByText('UT Imaging Center').length).toBeGreaterThan(1);
    expect(screen.getByText('Part of')).toBeInTheDocument();
    expect(screen.getByText('Lab-wide view')).toBeInTheDocument();
    expect(screen.queryByText('Parent organization')).toBeNull();
});

it('shows the pipelines in the Pipelines tab and the protocols in the Protocols tab', async () => {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.endsWith('/summary')) throw refused(401, 'not allowed to read this summary');
        return {
            data: {
                organization: { id: 'l1', name: 'Lab', kind: 'lab', parent: null },
                can_edit: false,
                protocols: [],
            },
        };
    });
    setup();
    fireEvent.click(await screen.findByRole('button', { name: 'Pipelines' }));
    expect(screen.getByText('pipelines content')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Protocols' }));
    expect(screen.queryByText('pipelines content')).not.toBeInTheDocument();
});

function mockLab(roles: { role: string; members: string[] }[]) {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.endsWith('/summary')) throw refused(401, 'not allowed to read this summary');
        if (url.endsWith('organization/l1')) return { data: { _id: 'l1', name: 'Lab', kind: 'lab', roles } };
        if (url.endsWith('/resource')) return { data: { resources: [{ _id: 'r1', name: 'Lab cluster' }] } };
        return {
            data: {
                organization: { id: 'l1', name: 'Lab', kind: 'lab', parent: null },
                can_edit: false,
                protocols: [],
            },
        };
    });
}

it("gives the organization's administrators a Resources tab with a New resource button", async () => {
    vi.stubEnv('VITE_AMARETTI_API_URL', 'https://amaretti.test/');
    mockLab([{ role: 'admin', members: ['7'] }]);
    setup();
    fireEvent.click(await screen.findByRole('button', { name: 'Resources' }));
    expect(await screen.findByRole('link', { name: /Lab cluster/ })).toHaveAttribute('href', '/resources/r1');
    expect(screen.getByRole('button', { name: 'New resource' })).toBeInTheDocument();
});

it('shows no Resources tab to an organization member, as the classic page did', async () => {
    mockLab([{ role: 'member', members: ['7'] }]);
    setup();
    expect(await screen.findByText('You: lab member')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Resources' })).toBeNull();
});
