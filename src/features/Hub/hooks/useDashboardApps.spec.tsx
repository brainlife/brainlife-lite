import axiosInstance from '@/app/axios.config';
import type { IProject } from '@/domains/project/Project.model';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import useDashboardApps from './useDashboardApps';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth: { payload: { sub: 7 } } }) }));

const mockGet = vi.mocked(axiosInstance.get);

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const run = (service: string, status: 'finished' | 'failed', days: number) => ({
    _id: `${service}-${status}-${days}`,
    status,
    service,
    _group_id: 42,
    ...(status === 'finished' ? { finish_date: daysAgo(days) } : { fail_date: daysAgo(days) }),
});

const project = {
    _id: 'p1',
    group_id: 42,
    stats: {
        datasets: {},
        apps: [{ count: 999, app: { _id: 'a1', name: 'App A', github: 'org/app-a', stats: { success_rate: 12 } } }],
    },
} as unknown as IProject;

const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        {children}
    </QueryClientProvider>
);

beforeEach(() => {
    mockGet.mockImplementation(async (url: string) => {
        if (url.endsWith('task'))
            return {
                data: {
                    tasks: [
                        run('org/app-a', 'finished', 1),
                        run('org/app-a', 'finished', 2),
                        run('org/app-a', 'failed', 3),
                        run('org/app-b', 'finished', 1),
                    ],
                },
            };
        if (url.endsWith('app?'))
            return {
                data: {
                    apps: [
                        { _id: 'a1', name: 'App A', github: 'org/app-a', stats: { success_rate: 12, users: 500 } },
                        { _id: 'b1', name: 'App B', github: 'org/app-b', stats: { success_rate: 40, users: 80 } },
                    ],
                },
            };
        throw new Error(`unexpected request ${url}`);
    });
});
afterEach(() => mockGet.mockReset());

describe('useDashboardApps with a project scope', () => {
    it("derives runs per month, runs and success rate from this project's runs only", async () => {
        const { result } = renderHook(() => useDashboardApps({ project }), { wrapper });
        await waitFor(() => expect(result.current.isReady).toBe(true));
        await waitFor(() => expect(result.current.rows[1]?.name).toBe('App B'));

        expect(
            result.current.rows.map(({ appId, name, count, successRate }) => [appId, name, count, successRate])
        ).toEqual([
            ['a1', 'App A', 3, (2 / 3) * 100],
            ['b1', 'App B', 1, 100],
        ]);
        const [appA] = result.current.rows;
        expect(appA.months).toHaveLength(12);
        expect(appA.months.reduce((sum, runs) => sum + runs, 0)).toBe(3);
        const urls = mockGet.mock.calls.map(([url]) => url);
        expect(urls.some((url) => url.endsWith('service/usage'))).toBe(false);
        const taskFinds = mockGet.mock.calls
            .filter(([url]) => url.endsWith('task'))
            .map(([, config]) => JSON.parse((config?.params as { find: string }).find)._group_id);
        expect(taskFinds).toEqual([{ $in: [42] }]);
    });

    it('keeps loading until the app records for its runs arrive, so rows never show a fallback name first', async () => {
        let resolveApps: (value: unknown) => void = () => {};
        const appsResponse = new Promise((resolve) => {
            resolveApps = resolve;
        });
        const taskResponse = mockGet.getMockImplementation()!;
        mockGet.mockImplementation(async (url: string, config) =>
            url.endsWith('app?') ? appsResponse : taskResponse(url, config)
        );
        const { result } = renderHook(() => useDashboardApps({ project }), { wrapper });
        await waitFor(() => expect(mockGet.mock.calls.some(([url]) => url.endsWith('app?'))).toBe(true));
        expect(result.current.isLoading).toBe(true);

        resolveApps({ data: { apps: [{ _id: 'a1', name: 'App A', github: 'org/app-a' }] } });
        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(result.current.rows[0].name).toBe('App A');
    });
});
