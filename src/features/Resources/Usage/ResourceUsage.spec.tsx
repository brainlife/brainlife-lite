import { cleanup, render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { IResource } from '@/domains/resource/Resource.model';
import ResourceUsage from './ResourceUsage';

const HOUR_MS = 60 * 60 * 1000;
const mocks = vi.hoisted(() => ({ get: vi.fn(), scopes: { warehouse: ['user'] } as { warehouse: string[] } }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth: { payload: { sub: 1, scopes: mocks.scopes } } }) }));
vi.mock('@mui/x-charts/LineChart', () => ({
    LineChart: ({ series }: { series: { data: number[] }[] }) => <div>Chart with {series[0].data.length} points</div>,
}));

const baseResource: IResource = {
    _id: 'r1',
    name: 'Cluster',
    avatar: '',
    resource_type: 'ssh',
    stats: {
        projects: [
            { _id: 11, count: 40, total_walltime: 12 * HOUR_MS },
            { _id: 12, count: 300, total_walltime: 120 * HOUR_MS },
            { _id: 13, count: 2, total_walltime: HOUR_MS },
        ],
    },
};

function serve(resource: IResource, usage: [number, number][]) {
    mocks.get.mockImplementation((url: string, config?: { params?: Record<string, unknown> }) => {
        if (url.endsWith('resource/usage/r1')) return Promise.resolve({ data: usage });
        if (url.endsWith('resource')) return Promise.resolve({ data: { count: 1, resources: [resource] } });
        if (url.endsWith('project')) {
            const projects = [{ _id: 'p11', name: 'Visible Project', group_id: 11, access: 'public' }];
            return Promise.resolve({ data: { count: 1, projects, params: config?.params } });
        }
        return Promise.reject(new Error(`unexpected ${url}`));
    });
}

function show() {
    return render(
        <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
            <MemoryRouter initialEntries={['/resources/r1/usage']}>
                <Routes>
                    <Route path="/resources/:resourceId/usage" element={<ResourceUsage />} />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
}

beforeEach(() => {
    mocks.get.mockReset();
    mocks.scopes = { warehouse: ['user'] };
});
afterEach(cleanup);

it('charts execution counts and hides per-project usage from people who cannot edit the resource', async () => {
    serve({ ...baseResource, _canedit: false }, [
        [1700000000, 0],
        [1700010800, 2],
    ]);
    show();
    expect(await screen.findByText('Chart with 2 points')).toBeInTheDocument();
    expect(screen.queryByText('Usage by project')).not.toBeInTheDocument();
});

it('shows an empty state when nothing ran in the last 30 days', async () => {
    serve({ ...baseResource, _canedit: false }, [[1700000000, 0]]);
    show();
    expect(await screen.findByText('No jobs have run on this resource in the last 30 days.')).toBeInTheDocument();
});

it('does not ask for execution counts on AWS Batch resources, as the classic page', async () => {
    serve({ ...baseResource, resource_type: 'aws_batch', _canedit: false }, []);
    show();
    expect(await screen.findByText(/Execution counts are not recorded for AWS Batch/)).toBeInTheDocument();
    expect(mocks.get.mock.calls.some(([url]) => String(url).includes('resource/usage'))).toBe(false);
});

it('lists per-project usage for resource admins, linking projects they can see', async () => {
    serve({ ...baseResource, _canedit: true }, [[1700000000, 1]]);
    show();
    const table = await screen.findByRole('table', { name: 'Usage by project' });
    const rows = await within(table).findAllByRole('row');
    expect(rows.map((row) => row.textContent)).toEqual([
        'ProjectTotal walltimeJobs',
        'Private project (group 12)120.0 hours300',
        'Visible Project12.0 hours40',
    ]);
    expect(within(table).getByRole('link', { name: 'Visible Project' })).toHaveAttribute('href', '/projects/p11');
    expect(screen.getByText('1 more project has used 10 hours or less.')).toBeInTheDocument();
    const projectCall = mocks.get.mock.calls.find(([url]) => String(url).endsWith('project'));
    expect(projectCall?.[1]?.params).not.toHaveProperty('admin');
});

it('asks the warehouse for every project when a platform admin looks', async () => {
    mocks.scopes = { warehouse: ['user', 'admin'] };
    serve({ ...baseResource, _canedit: true }, [[1700000000, 1]]);
    show();
    await screen.findByRole('table', { name: 'Usage by project' });
    const projectCall = mocks.get.mock.calls.find(([url]) => String(url).endsWith('project'));
    expect(projectCall?.[1]?.params).toMatchObject({ admin: true });
});
