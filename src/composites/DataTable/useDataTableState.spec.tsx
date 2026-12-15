import { IDatasetLite } from '@/domains/dataset/datasetQueries';
import { renderHook } from '@testing-library/react';
import { DatasetPaginationApi } from '@/domains/dataset/useDatasetPagination';
import useDataTableState from './useDataTableState';

const queryResult = vi.hoisted(() => ({ data: [] as unknown[], isLoading: false }));

vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@tanstack/react-query')>()),
    useQuery: () => queryResult,
}));

function buildPagination(datasets: IDatasetLite[]): DatasetPaginationApi {
    return {
        datasets,
        count: datasets.length,
        size: 0,
        pageIndex: 0,
        pageSize: 50,
        pageCount: 1,
        pageNext: vi.fn(),
        pagePrev: vi.fn(),
        setPage: vi.fn(),
        setPageSize: vi.fn(),
        canPageNext: false,
        canPagePrev: false,
        isLoading: false,
        isFetching: false,
        isError: false,
    };
}

describe('useDataTableState', () => {
    it('shows data rows even when no apps are registered (a fresh install)', () => {
        queryResult.data = [];
        const dataset = { _id: 'dataset-1', datatype: 'datatype-1', meta: { subject: '01' } } as IDatasetLite;
        const { result } = renderHook(() => useDataTableState({ pagination: buildPagination([dataset]) }));

        const columnIds = result.current.table.getAllLeafColumns().map((column) => column.id);
        expect(columnIds).toEqual(expect.arrayContaining(['Datatype', 'Source', 'Created']));
        expect(result.current.table.getCoreRowModel().rows[0].getVisibleCells().length).toBeGreaterThan(0);
    });
});
