import { datatypeQueries } from '@/hooks/datatypeQueries';
import useGetDatasetsForCollection from '@/hooks/useGetDatasetsForCollection';
import { ICollectionDataset } from '@/models/Dataset.model';
import { useQuery } from '@tanstack/react-query';
import {
    ColumnFiltersState,
    createColumnHelper,
    getCoreRowModel,
    getExpandedRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getGroupedRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    GroupingState,
    PaginationState,
    SortingState,
    useReactTable,
} from '@tanstack/react-table';
import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import CollectionsDataTableCell from '../components/CollectionsDataTableCell';
import CollectionsDataTableHeader from '../components/CollectionsDataTableHeader';
import DataTableDatypeCell from '@/features/ProjectData/components/DataTableDatatypeCell';
import CollectionsDataTableAnnotationsCell from '../components/CollectionsDataTableAnnotationsCell';

const columnHelper = createColumnHelper<ICollectionDataset>();

function useCollectionDataTableState() {
    const { collectionId } = useParams<{ collectionId: string }>();
    const { data: collectioDatasets, isLoading: getDatasetsIsLoading } = useGetDatasetsForCollection(collectionId);
    const { isLoading: getDatatypesMapIsLoading } = useQuery(datatypeQueries.datatypeMap());

    const datasets = useMemo(() => {
        if (!collectioDatasets) return [];
        return [...collectioDatasets];
    }, [collectioDatasets]);

    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 20,
    });
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [grouping, setGrouping] = useState<GroupingState>([]);
    const [sorting, setSorting] = useState<SortingState>([]);

    const columns = useMemo(() => {
        const columns = [];

        columns.push(
            columnHelper.accessor(
                ({ dataset }) => {
                    const meta = dataset?.meta;
                    const sessionString = meta?.session ? ` / ${meta?.session}` : '';
                    return `${meta?.subject || ''}${sessionString}`;
                },
                {
                    id: 'Subject / Session',
                    size: 15,
                    minSize: 15,
                    maxSize: 15,
                    cell: CollectionsDataTableCell,
                    header: CollectionsDataTableHeader,
                    enableSorting: true,
                    sortingFn: 'text',
                }
            ),
            columnHelper.accessor('dataset.datatype', {
                id: 'Datatype',
                size: 20,
                minSize: 20,
                maxSize: 20,
                enableSorting: false,
                cell: DataTableDatypeCell,
                header: CollectionsDataTableHeader,
                filterFn: (row, _columnId, filterValue) => {
                    return row.original.dataset?.datatype === filterValue;
                },
            }),
            columnHelper.accessor('dataset.tags', {
                id: 'Annotations',
                size: 15,
                minSize: 15,
                maxSize: 15,
                enableGrouping: false,
                enableSorting: false,
                filterFn: 'arrIncludes',
                cell: CollectionsDataTableAnnotationsCell,
                header: CollectionsDataTableHeader,
            })
        );

        return columns;
    }, []);

    const data = useMemo(() => datasets, [datasets]);

    const table = useReactTable({
        data: data,
        columns: columns,
        onSortingChange: setSorting,
        onGroupingChange: setGrouping,
        onPaginationChange: setPagination,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        onColumnFiltersChange: setColumnFilters,
        getFacetedUniqueValues: getFacetedUniqueValues(),
        getFacetedRowModel: getFacetedRowModel(),
        groupedColumnMode: false,
        enableSubRowSelection: true,
        state: {
            pagination: pagination,
            columnFilters: columnFilters,
            grouping: grouping,
            sorting: sorting,
        },
        initialState: {
            expanded: true,
        },
    });

    return {
        table,
        isLoading: getDatasetsIsLoading || getDatatypesMapIsLoading,
    };
}

export default useCollectionDataTableState;
