import { datasetQueries, IDatasetLite, ProjectDatasetsListFilters } from '@/domains/dataset/datasetQueries';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

const DEFAULT_PAGE_SIZE = 50;

export type DatasetPaginationOptions = {
    filters?: ProjectDatasetsListFilters;
    initialPageSize?: number;
    enabled?: boolean;
};

export type DatasetPaginationApi = {
    datasets: IDatasetLite[];
    count: number;
    size: number;
    pageIndex: number;
    pageSize: number;
    pageCount: number;
    pageNext: () => void;
    pagePrev: () => void;
    setPage: (pageIndex: number) => void;
    setPageSize: (pageSize: number) => void;
    canPageNext: boolean;
    canPagePrev: boolean;
    isLoading: boolean;
    isFetching: boolean;
    isError: boolean;
};

function useDatasetPagination(
    projectId: string | undefined,
    options: DatasetPaginationOptions = {}
): DatasetPaginationApi {
    const { filters, initialPageSize = DEFAULT_PAGE_SIZE, enabled = true } = options;
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSizeState] = useState(initialPageSize);
    const filtersKey = [
        projectId,
        filters?.subject,
        filters?.session,
        filters?.datatype,
        filters?.source,
        filters?.annotations,
        filters?.search,
    ].join('\0');
    const [prevFiltersKey, setPrevFiltersKey] = useState(filtersKey);
    const resolvedPageIndex = filtersKey !== prevFiltersKey ? 0 : pageIndex;
    if (filtersKey !== prevFiltersKey) {
        setPrevFiltersKey(filtersKey);
        setPageIndex(0);
    }

    const skip = resolvedPageIndex * pageSize;
    const { data, isLoading, isFetching, isError } = useQuery({
        ...datasetQueries.project.paginated(projectId, filters, { skip, limit: pageSize }),
        enabled: enabled && !!projectId,
    });

    const count = data?.count ?? 0;
    const pageCount = count === 0 ? 0 : Math.ceil(count / pageSize);

    useEffect(() => {
        if (pageCount > 0 && pageIndex > pageCount - 1) {
            setPageIndex(pageCount - 1);
        }
    }, [pageCount, pageIndex]);

    const setPage = (nextPageIndex: number) => {
        if (pageCount === 0) {
            setPageIndex(0);
            return;
        }
        setPageIndex(Math.min(Math.max(nextPageIndex, 0), pageCount - 1));
    };

    const setPageSize = (nextPageSize: number) => {
        setPageSizeState(nextPageSize);
        setPageIndex(0);
    };

    const pageNext = () => setPage(pageIndex + 1);
    const pagePrev = () => setPage(pageIndex - 1);

    return {
        datasets: data?.datasets ?? [],
        count,
        size: data?.size ?? 0,
        pageIndex: resolvedPageIndex,
        pageSize,
        pageCount,
        pageNext,
        pagePrev,
        setPage,
        setPageSize,
        canPageNext: pageCount > 0 && resolvedPageIndex < pageCount - 1,
        canPagePrev: resolvedPageIndex > 0,
        isLoading,
        isFetching,
        isError,
    };
}

export default useDatasetPagination;
