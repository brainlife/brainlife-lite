import { IDatasetLite } from '@/hooks/datasetQueries';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import useDatasetPagination from './useDatasetPagination';

const axiosGetMock = vi.hoisted(() => vi.fn());

vi.mock('@/axios.config', () => ({
    default: {
        get: axiosGetMock,
        interceptors: {
            request: { use: vi.fn() },
            response: { use: vi.fn() },
        },
    },
}));

function buildDataset(overrides: Partial<IDatasetLite> = {}): IDatasetLite {
    return {
        _id: 'dataset-1',
        datatype: 'datatype-1',
        size: 1024,
        meta: { subject: 'sub-01' },
        ...overrides,
    } as IDatasetLite;
}

function mockDatasetsPage({
    datasets,
    count,
    size = 0,
}: {
    datasets: IDatasetLite[];
    count: number;
    size?: number;
}) {
    axiosGetMock.mockResolvedValue({ data: { datasets, count, size } });
}

function createWrapper() {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
                gcTime: Infinity,
            },
        },
    });

    return function Wrapper({ children }: PropsWithChildren) {
        return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
    };
}

function getLastRequestParams() {
    const lastCall = axiosGetMock.mock.calls.at(-1);
    return lastCall?.[1]?.params as { skip?: number; limit?: number; find?: string; sort?: string };
}

describe('useDatasetPagination', () => {
    beforeEach(() => {
        axiosGetMock.mockReset();
    });

    it('loads the first page with default page size', async () => {
        const pageDatasets = [buildDataset({ _id: 'dataset-1' }), buildDataset({ _id: 'dataset-2' })];
        mockDatasetsPage({ datasets: pageDatasets, count: 45, size: 9000 });

        const { result } = renderHook(() => useDatasetPagination('project-1'), {
            wrapper: createWrapper(),
        });

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        expect(result.current.datasets).toEqual(pageDatasets);
        expect(result.current.count).toBe(45);
        expect(result.current.size).toBe(9000);
        expect(result.current.pageIndex).toBe(0);
        expect(result.current.pageSize).toBe(20);
        expect(result.current.pageCount).toBe(3);
        expect(result.current.canPageNext).toBe(true);
        expect(result.current.canPagePrev).toBe(false);
        expect(getLastRequestParams()).toMatchObject({ skip: 0, limit: 20 });
    });

    it('does not fetch when projectId is undefined', async () => {
        mockDatasetsPage({ datasets: [], count: 0 });

        const { result } = renderHook(() => useDatasetPagination(undefined), {
            wrapper: createWrapper(),
        });

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        expect(axiosGetMock).not.toHaveBeenCalled();
        expect(result.current.datasets).toEqual([]);
        expect(result.current.count).toBe(0);
        expect(result.current.pageCount).toBe(0);
    });

    it('does not fetch when enabled is false', async () => {
        mockDatasetsPage({ datasets: [buildDataset()], count: 1 });

        const { result } = renderHook(() => useDatasetPagination('project-1', { enabled: false }), {
            wrapper: createWrapper(),
        });

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        expect(axiosGetMock).not.toHaveBeenCalled();
        expect(result.current.datasets).toEqual([]);
    });

    it('passes subjectId in the find query', async () => {
        mockDatasetsPage({ datasets: [buildDataset()], count: 1 });

        const { result } = renderHook(
            () => useDatasetPagination('project-1', { subjectId: 'sub-01' }),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        const find = JSON.parse(getLastRequestParams().find ?? '{}');
        expect(find).toMatchObject({
            removed: false,
            project: 'project-1',
            'meta.subject': 'sub-01',
        });
    });

    it('pageNext advances to the next page and updates skip', async () => {
        mockDatasetsPage({ datasets: [buildDataset({ _id: 'page-1' })], count: 45 });

        const { result } = renderHook(() => useDatasetPagination('project-1'), {
            wrapper: createWrapper(),
        });

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        mockDatasetsPage({ datasets: [buildDataset({ _id: 'page-2' })], count: 45 });

        act(() => {
            result.current.pageNext();
        });

        await waitFor(() => {
            expect(result.current.pageIndex).toBe(1);
            expect(result.current.datasets[0]?._id).toBe('page-2');
        });

        expect(result.current.canPagePrev).toBe(true);
        expect(result.current.canPageNext).toBe(true);
        expect(getLastRequestParams()).toMatchObject({ skip: 20, limit: 20 });
    });

    it('pagePrev goes back a page', async () => {
        mockDatasetsPage({ datasets: [buildDataset({ _id: 'page-1' })], count: 45 });

        const { result } = renderHook(() => useDatasetPagination('project-1'), {
            wrapper: createWrapper(),
        });

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        mockDatasetsPage({ datasets: [buildDataset({ _id: 'page-2' })], count: 45 });
        act(() => {
            result.current.pageNext();
        });
        await waitFor(() => {
            expect(result.current.pageIndex).toBe(1);
        });

        mockDatasetsPage({ datasets: [buildDataset({ _id: 'page-1-again' })], count: 45 });
        act(() => {
            result.current.pagePrev();
        });

        await waitFor(() => {
            expect(result.current.pageIndex).toBe(0);
            expect(result.current.datasets[0]?._id).toBe('page-1-again');
        });

        expect(result.current.canPagePrev).toBe(false);
        expect(getLastRequestParams()).toMatchObject({ skip: 0, limit: 20 });
    });

    it('setPage clamps to the valid page range', async () => {
        mockDatasetsPage({ datasets: [buildDataset()], count: 45 });

        const { result } = renderHook(() => useDatasetPagination('project-1'), {
            wrapper: createWrapper(),
        });

        await waitFor(() => {
            expect(result.current.pageCount).toBe(3);
        });

        act(() => {
            result.current.setPage(99);
        });
        expect(result.current.pageIndex).toBe(2);

        act(() => {
            result.current.setPage(-5);
        });
        expect(result.current.pageIndex).toBe(0);
    });

    it('setPageSize resets to the first page and refetches with the new limit', async () => {
        mockDatasetsPage({ datasets: [buildDataset({ _id: 'page-1' })], count: 100 });

        const { result } = renderHook(() => useDatasetPagination('project-1'), {
            wrapper: createWrapper(),
        });

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        mockDatasetsPage({ datasets: [buildDataset({ _id: 'page-2' })], count: 100 });
        act(() => {
            result.current.pageNext();
        });
        await waitFor(() => {
            expect(result.current.pageIndex).toBe(1);
        });

        mockDatasetsPage({ datasets: [buildDataset({ _id: 'resized' })], count: 100 });
        act(() => {
            result.current.setPageSize(50);
        });

        await waitFor(() => {
            expect(result.current.pageIndex).toBe(0);
            expect(result.current.pageSize).toBe(50);
            expect(result.current.pageCount).toBe(2);
            expect(result.current.datasets[0]?._id).toBe('resized');
        });

        expect(getLastRequestParams()).toMatchObject({ skip: 0, limit: 50 });
    });

    it('respects initialPageSize', async () => {
        mockDatasetsPage({ datasets: [buildDataset()], count: 100 });

        const { result } = renderHook(() => useDatasetPagination('project-1', { initialPageSize: 10 }), {
            wrapper: createWrapper(),
        });

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        expect(result.current.pageSize).toBe(10);
        expect(result.current.pageCount).toBe(10);
        expect(getLastRequestParams()).toMatchObject({ skip: 0, limit: 10 });
    });

    it('disables next/prev when there is only one page', async () => {
        mockDatasetsPage({ datasets: [buildDataset()], count: 5 });

        const { result } = renderHook(() => useDatasetPagination('project-1'), {
            wrapper: createWrapper(),
        });

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        expect(result.current.pageCount).toBe(1);
        expect(result.current.canPageNext).toBe(false);
        expect(result.current.canPagePrev).toBe(false);

        act(() => {
            result.current.pageNext();
        });
        expect(result.current.pageIndex).toBe(0);
    });

    it('clamps pageIndex when the total count shrinks', async () => {
        mockDatasetsPage({ datasets: [buildDataset({ _id: 'page-1' })], count: 60 });

        const queryClient = new QueryClient({
            defaultOptions: {
                queries: {
                    retry: false,
                    gcTime: Infinity,
                },
            },
        });

        const { result } = renderHook(() => useDatasetPagination('project-1'), {
            wrapper: function Wrapper({ children }: PropsWithChildren) {
                return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
            },
        });

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        mockDatasetsPage({ datasets: [buildDataset({ _id: 'page-3' })], count: 60 });
        act(() => {
            result.current.setPage(2);
        });
        await waitFor(() => {
            expect(result.current.pageIndex).toBe(2);
        });

        mockDatasetsPage({ datasets: [buildDataset({ _id: 'shrunk' })], count: 10 });
        await act(async () => {
            await queryClient.invalidateQueries({ queryKey: ['datasets', 'project', 'paginated'] });
        });

        await waitFor(() => {
            expect(result.current.count).toBe(10);
            expect(result.current.pageCount).toBe(1);
            expect(result.current.pageIndex).toBe(0);
        });
    });

    it('exposes isError when the request fails', async () => {
        axiosGetMock.mockRejectedValue(new Error('network error'));

        const { result } = renderHook(() => useDatasetPagination('project-1'), {
            wrapper: createWrapper(),
        });

        await waitFor(() => {
            expect(result.current.isError).toBe(true);
        });

        expect(result.current.datasets).toEqual([]);
        expect(result.current.count).toBe(0);
    });
});
