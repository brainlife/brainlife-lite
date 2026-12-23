import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import axiosInstance from '@/app/axios.config';
import theme from '@/app/theme';
import OrganizationResources from './OrganizationResources';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn(), post: vi.fn() } }));
vi.mock('notistack', () => ({ enqueueSnackbar: vi.fn() }));

const USER_SUB = '42';
const organizationProjects = [
    { _id: 'p1', name: 'Lab Project', group_id: 11, user_id: USER_SUB, admins: [], members: [], guests: [] },
    { _id: 'p2', name: 'Someone Else Project', group_id: 12, user_id: '9', admins: [], members: [], guests: [] },
];

function setup(canCreate: boolean) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
        <ThemeProvider theme={theme}>
            <QueryClientProvider client={client}>
                <MemoryRouter initialEntries={['/organizations/org-1']}>
                    <Routes>
                        <Route
                            path="/organizations/:organizationId"
                            element={
                                <OrganizationResources
                                    organizationId="org-1"
                                    organizationName="Vision Lab"
                                    canCreate={canCreate}
                                    userSub={USER_SUB}
                                />
                            }
                        />
                        <Route
                            path="/organizations/:organizationId/resources/:resourceId/settings"
                            element={<div>settings page</div>}
                        />
                    </Routes>
                </MemoryRouter>
            </QueryClientProvider>
        </ThemeProvider>
    );
}

beforeEach(() => {
    vi.stubEnv('VITE_AMARETTI_API_URL', 'https://amaretti.test/');
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
    vi.mocked(axiosInstance.get).mockReset();
    vi.mocked(axiosInstance.post).mockReset();
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.endsWith('project/organization/org-1')) return { data: { projects: organizationProjects } };
        return {
            data: {
                resources: [
                    { _id: 'r2', name: 'zeta cluster', status: 'ok', active: true, config: { desc: 'GPU nodes' } },
                    { _id: 'r1', name: 'Alpha cluster', status: 'failed', active: false },
                ],
            },
        };
    });
});

it("lists the organization's resources by name, each linked to its page", async () => {
    setup(false);

    expect(await screen.findByText('Resources (2)')).toBeInTheDocument();
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/resources/r1', '/resources/r2']);
    expect(within(links[0]).getByText('Inactive')).toBeInTheDocument();
    expect(within(links[1]).getByText('GPU nodes')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'New resource' })).toBeNull();

    const [url, { params }] = vi.mocked(axiosInstance.get).mock.calls[0] as [string, { params: { find: string } }];
    expect(url).toBe('https://amaretti.test/resource');
    expect(JSON.parse(params.find)).toEqual({ organization: 'org-1', status: { $ne: 'removed' } });
});

it('says so when the organization has no resources', async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({ data: { resources: [] } });
    setup(true);

    expect(await screen.findByText('This organization has no resources yet.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New resource' })).toBeInTheDocument();
});

it('creates a resource that belongs to the organization, as the classic organization page posted it', async () => {
    vi.mocked(axiosInstance.post).mockResolvedValue({ data: { _id: 'new-1', organization: 'org-1' } });
    setup(true);

    fireEvent.click(await screen.findByRole('button', { name: 'New resource' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('The resource will belong to Vision Lab.')).toBeInTheDocument();

    fireEvent.click(within(dialog).getByLabelText('AWS Batch'));
    fireEvent.change(within(dialog).getByPlaceholderText('My new resource'), { target: { value: 'Lab batch' } });
    // the project picker offers only the organization's projects this user owns or administers
    fireEvent.mouseDown(within(dialog).getByPlaceholderText('Select projects that can use this resource'));
    expect(screen.queryByRole('option', { name: 'Someone Else Project' })).toBeNull();
    fireEvent.click(await screen.findByRole('option', { name: 'Lab Project' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Create Resource' }));

    await waitFor(() => expect(axiosInstance.post).toHaveBeenCalledTimes(1));
    const [url, body] = vi.mocked(axiosInstance.post).mock.calls[0];
    expect(url).toBe('https://amaretti.test/resource');
    expect(body).toMatchObject({
        name: 'Lab batch',
        organization: 'org-1',
        resource_type: 'aws_batch',
        admins: [USER_SUB],
        gids: [11],
        active: true,
    });
    expect(await screen.findByText('settings page')).toBeInTheDocument();
});
