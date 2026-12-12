import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import useGetDataladCollections from '@/domains/collection/useGetDataladCollections';
import { ICollection } from '@/domains/collection/Collection.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import CollectionsTableCell from '../components/CollectionsTableCell';
import CollectionsTableHeader from '../components/CollectionsTableHeader';
import { CollectionsTableDatatypes } from '../components/CollectionsTableDatatypes';
import { CollectionsTableStats } from '../components/CollectionsTableStats';
import {
    ColumnFiltersState,
    createColumnHelper,
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    PaginationState,
    SortingState,
    useReactTable,
} from '@tanstack/react-table';

const columnHelper = createColumnHelper<ICollection>();

function useCollectionsTableState() {
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 20,
    });
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [sorting, setSorting] = useState<SortingState>([]);
    const { data: collections, isLoading: getCollectionsIsLoading } = useGetDataladCollections();
    const { isLoading } = useQuery(datatypeQueries.datatypeMap()); // this is used in other places, so we preload it here

    const uniqueifiedCollections = useMemo(() => {
        if (!collections || getCollectionsIsLoading || isLoading) return [];

        const collectionGroups = new Map<string, ICollection[]>();
        collections.forEach((collection) => {
            let key = collection.path;
            if (collection.path.startsWith('OpenNeuro/')) {
                // OpenNeuro datasets have a path like: OpenNeuro/<OpenNeuroID>/<versionNumber>
                // We want to extract the ID and use it as a unique identifier
                const pathTokens = collection.path.split('/');
                pathTokens.splice(2, pathTokens.length - 2);
                key = pathTokens.join('/');
            }
            if (!key) return;

            const collectionsInMap = collectionGroups.get(key);
            if (!collectionsInMap) {
                collectionGroups.set(key, [collection]);
            } else {
                collectionGroups.set(key, [...collectionsInMap, collection]);
            }
        });

        return Array.from(collectionGroups).map(([, collections]) => {
            const sortedCollections = collections.sort((a, b) => (a?.version || '').localeCompare(b?.version || ''));
            return sortedCollections[sortedCollections.length - 1];
        });
    }, [collections, getCollectionsIsLoading, isLoading]);

    const columns = useMemo(() => {
        return [
            columnHelper.accessor(({ dataset_description }) => dataset_description?.Name, {
                id: 'Name',
                cell: CollectionsTableCell,
                header: CollectionsTableHeader,
                size: 30,
                minSize: 30,
                enableSorting: true,
                maxSize: 30,
            }),
            columnHelper.accessor(({ dataset_description }) => dataset_description?.Authors, {
                id: 'Authors',
                cell: CollectionsTableCell,
                header: CollectionsTableHeader,
                size: 30,
                minSize: 30,
                maxSize: 30,
                enableSorting: false,
                filterFn: (row, _columnId, filterValue) => {
                    const filter = filterValue as string;

                    return (row.original.dataset_description?.Authors || []).some((author) =>
                        author.toLocaleLowerCase().includes(filter.toLocaleLowerCase())
                    );
                },
            }),
            columnHelper.accessor('stats.datatypes', {
                id: 'Datatypes',
                cell: CollectionsTableDatatypes,
                header: CollectionsTableHeader,
                size: 20,
                minSize: 20,
                maxSize: 20,
                enableSorting: false,
                filterFn: (row, _columnId, filterValue) => {
                    return Object.keys(row.original.stats?.datatypes || {}).some(
                        (datatype) => datatype === filterValue
                    );
                },
            }),
            columnHelper.display({
                id: 'Stats',
                cell: CollectionsTableStats,
                header: CollectionsTableHeader,
                size: 10,
                minSize: 10,
                maxSize: 10,
                enableSorting: false,
                enableColumnFilter: false,
            }),
        ];
    }, []);

    const data = useMemo(() => {
        return [...uniqueifiedCollections];
    }, [uniqueifiedCollections]);

    const table = useReactTable({
        data: data,
        columns: columns,
        onSortingChange: setSorting,
        onPaginationChange: setPagination,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        state: {
            pagination: pagination,
            columnFilters: columnFilters,
            sorting: sorting,
        },
    });

    return {
        table,
        isLoading: getCollectionsIsLoading || isLoading,
    };
}

export default useCollectionsTableState;
