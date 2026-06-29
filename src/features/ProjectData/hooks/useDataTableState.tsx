import { datasetQueries } from '@/hooks/datasetQueries';
import { IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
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
import { DataTableAction } from '../components/DataTableAction';
import DataTableCell from '../components/DataTableCell';
import DataTableHeader from '../components/DataTableHeader';
import { DataTableSelectCell, DataTableSelectHeader } from '../components/DataTableSelect';
import { DataTableAnnotationsCell } from '../components/DataTableAnnotationsCell';
import { filterDateFunction } from '@/components/Table/table.utils';
import DataTableDatypeCell from '../components/DataTableDatatypeCell';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import DataTableStatusCell from '../components/DataTableStatusCell';

const columnHelper = createColumnHelper<IDataset>();

function useDataTableState({
    disabledDatasetIds,
    onSelectItems,
}: {
    disabledDatasetIds?: Set<string>;
    onSelectItems?: (rows: IDataset[]) => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: datasets, isLoading } = useQuery(datasetQueries.project.id(projectId, undefined));
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 20,
    });
    const { isLoading: isLoadingDatatypesMap } = useQuery(datatypeQueries.datatypeMap());
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [grouping, setGrouping] = useState<GroupingState>([]);
    const [sorting, setSorting] = useState<SortingState>([]);

    const columns = useMemo(() => {
        const columns = [];

        if (onSelectItems) {
            columns.push(
                columnHelper.display({
                    id: 'select',
                    size: 5,
                    minSize: 5,
                    maxSize: 5,
                    header: DataTableSelectHeader,
                    cell: DataTableSelectCell,
                    filterFn: (row) => {
                        if (!disabledDatasetIds) return true;
                        return !disabledDatasetIds.has(row.original._id || '');
                    },
                })
            );
        }

        columns.push(
            columnHelper.accessor((val) => val.status, {
                id: 'Status',
                size: 10,
                minSize: 10,
                maxSize: 10,
                cell: DataTableStatusCell,
            }),
            columnHelper.accessor(
                ({ meta }) => {
                    const sessionString = meta?.session ? ` / ${meta?.session}` : '';
                    return `${meta?.subject || ''}${sessionString}`;
                },
                {
                    id: 'Subject / Session',
                    size: 15,
                    minSize: 15,
                    maxSize: 15,
                    cell: DataTableCell,
                    header: DataTableHeader,
                    enableGrouping: true,
                    enableSorting: true,
                }
            ),
            columnHelper.accessor((val) => val.prov?.task?.name ?? '', {
                id: 'Description',
                size: 10,
                minSize: 10,
                maxSize: 10,
                cell: DataTableCell,
                header: DataTableHeader,
                enableGrouping: false,
                enableSorting: false,
            }),
            columnHelper.accessor('create_date', {
                id: 'Created',
                size: 10,
                minSize: 10,
                maxSize: 10,
                cell: DataTableCell,
                header: DataTableHeader,
                filterFn: filterDateFunction,
                enableColumnFilter: true,
                enableSorting: true,
                sortingFn: 'datetime',
            }),
            columnHelper.accessor('size', {
                id: 'Size',
                size: 10,
                minSize: 10,
                maxSize: 10,
                enableGrouping: false,
                cell: DataTableCell,
                header: DataTableHeader,
                aggregationFn: 'sum',
                enableColumnFilter: false,
                enableSorting: true,
                sortingFn: 'alphanumeric',
            }),
            columnHelper.accessor('datatype._id', {
                id: 'Datatype',
                size: 15,
                minSize: 15,
                maxSize: 15,
                cell: DataTableDatypeCell,
                header: DataTableHeader,
                filterFn: (row, _columnId, filterValue) => {
                    return (row.original.datatype as IDataType)._id === filterValue;
                },
                enableGrouping: true,
                enableSorting: false,
            }),
            columnHelper.accessor('tags', {
                id: 'Annotations',
                size: 15,
                minSize: 15,
                maxSize: 15,
                enableGrouping: false,
                enableSorting: false,
                filterFn: 'arrIncludes',
                cell: DataTableAnnotationsCell,
                header: DataTableHeader,
            }),
            columnHelper.display({
                id: 'Actions',
                size: 15,
                minSize: 15,
                maxSize: 15,
                header: () => <></>,
                cell: DataTableAction,
            })
        );

        return columns;
    }, [disabledDatasetIds, onSelectItems]);

    const data = useMemo(() => {
        if (!datasets) return [];
        // Handle both array and object with datasets property
        return Array.isArray(datasets) ? datasets : datasets.datasets || [];
    }, [datasets]);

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
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        groupedColumnMode: false,
        enableRowSelection: (row) => {
            if (!disabledDatasetIds || !row.original._id) return true;
            return !disabledDatasetIds.has(row.original._id);
        },
        meta: {
            disabledDatasetIds: disabledDatasetIds,
        },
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

    return { table, isLoading: isLoading || isLoadingDatatypesMap };
}

export default useDataTableState;
