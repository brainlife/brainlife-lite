import { useQuery } from '@tanstack/react-query';
import {
    CellContext,
    Column,
    ColumnFiltersState,
    HeaderContext,
    OnChangeFn,
    PaginationState,
    Row,
    Table,
    createColumnHelper,
    getCoreRowModel,
    getExpandedRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getGroupedRowModel,
    getSortedRowModel,
    GroupingState,
    SortingState,
    useReactTable,
} from '@tanstack/react-table';
import { useMemo, useState } from 'react';
import { DataTableAction } from '../components/DataTableAction';
import DataTableCell from '../components/DataTableCell';
import DataTableHeader from '../components/DataTableHeader';
import { DataTableSelectCell, DataTableSelectHeader } from '../components/DataTableSelect';
import { DataTableAnnotationsCell } from '../components/DataTableAnnotationsCell';
import { filterDateFunction } from '@/components/Table/table.utils';
import DataTableDatypeCell from '../components/DataTableDatatypeCell';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import DataTableStatusCell from '../components/DataTableStatusCell';
import { getId } from '@/utils/common';
import { DatasetPaginationApi } from './useDatasetPagination';

/**
 * Data table row — derived from pagination so table UI follows the paginated
 * dataset shape without redeclaring it. Prefer these aliases in table components.
 */
export type DataTableRow = DatasetPaginationApi['datasets'][number];
export type DataTableCellContext<TValue = unknown> = CellContext<DataTableRow, TValue>;
export type DataTableHeaderContext<TValue = unknown> = HeaderContext<DataTableRow, TValue>;
export type DataTableInstance = Table<DataTableRow>;
export type DataTableColumn<TValue = unknown> = Column<DataTableRow, TValue>;
export type DataTableRowInstance = Row<DataTableRow>;

const columnHelper = createColumnHelper<DataTableRow>();

function externalAssetReference(row: DataTableRow) {
    const isExternal = row.storage === 'external' || Boolean(row.storage_config?.provider);
    return isExternal ? row.desc || '' : undefined;
}

function dandiIdentity(row: DataTableRow) {
    // Parse the description as a fallback for existing virtual datasets that
    // predate subject/session metadata or do not expose storage_config fields.
    const reference = row.desc || '';
    const pathSubject = reference.match(/(?:^|\/)sub-([^/_]+)/)?.[1];
    const pathSession = reference.match(/(?:^|[_/])ses-([^_/]+)/)?.[1];
    const subject = row.meta?.subject || pathSubject;
    const storedSession = row.meta?.session;
    const session = typeof storedSession === 'string' && storedSession.trim() ? storedSession : pathSession;
    const conciseSession =
        typeof subject === 'string' && session?.startsWith(`${subject}-`) ? session.slice(subject.length + 1) : session;
    return { subject, session: conciseSession };
}

function datasetDescription(row: DataTableRow) {
    const reference = externalAssetReference(row);
    if (reference) return reference.split('/').filter(Boolean).pop() || reference;
    return row.prov?.task?.name || row.desc || '';
}

function useDataTableState({
    pagination,
    disabledDatasetIds,
    onSelectItems,
}: {
    pagination: DatasetPaginationApi;
    disabledDatasetIds?: Set<string>;
    onSelectItems?: (rows: DataTableRow[]) => void;
}) {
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
            columnHelper.accessor((row) => dandiIdentity(row).subject ?? row.meta?.subject ?? '', {
                id: 'Subject',
                size: 13,
                minSize: 13,
                maxSize: 13,
                cell: DataTableCell,
                header: DataTableHeader,
                enableGrouping: true,
                enableSorting: true,
            }),
            columnHelper.accessor((row) => dandiIdentity(row).session ?? row.meta?.session ?? '', {
                id: 'Session',
                size: 11,
                minSize: 11,
                maxSize: 11,
                cell: DataTableCell,
                header: DataTableHeader,
                enableGrouping: false,
                enableSorting: true,
            }),
            columnHelper.accessor(datasetDescription, {
                id: 'Description / Asset',
                size: 25,
                minSize: 25,
                maxSize: 25,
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
            columnHelper.accessor((row) => getId(row.datatype), {
                id: 'Datatype',
                size: 15,
                minSize: 15,
                maxSize: 15,
                cell: DataTableDatypeCell,
                header: DataTableHeader,
                filterFn: (row, _columnId, filterValue) => {
                    return getId(row.original.datatype) === filterValue;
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

    const onPaginationChange: OnChangeFn<PaginationState> = (updater) => {
        const next =
            typeof updater === 'function'
                ? updater({ pageIndex: pagination.pageIndex, pageSize: pagination.pageSize })
                : updater;

        if (next.pageSize !== pagination.pageSize) {
            pagination.setPageSize(next.pageSize);
            return;
        }
        if (next.pageIndex !== pagination.pageIndex) {
            pagination.setPage(next.pageIndex);
        }
    };

    const table = useReactTable({
        data: pagination.datasets,
        columns: columns,
        onSortingChange: setSorting,
        onGroupingChange: setGrouping,
        onPaginationChange,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        onColumnFiltersChange: setColumnFilters,
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        groupedColumnMode: false,
        manualPagination: true,
        pageCount: pagination.pageCount,
        rowCount: pagination.count,
        enableRowSelection: (row) => {
            if (!disabledDatasetIds || !row.original._id) return true;
            return !disabledDatasetIds.has(row.original._id);
        },
        meta: {
            disabledDatasetIds: disabledDatasetIds,
        },
        enableSubRowSelection: true,
        state: {
            pagination: {
                pageIndex: pagination.pageIndex,
                pageSize: pagination.pageSize,
            },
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
        isLoading: pagination.isLoading || isLoadingDatatypesMap,
        isFetching: pagination.isFetching,
    };
}

export default useDataTableState;
