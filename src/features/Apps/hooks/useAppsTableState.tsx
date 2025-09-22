import { appQueries } from '@/hooks/appQueries';
import { IBrainlifeLiteApp } from '@/models/App.model';
import { getId } from '@/utils/common';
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
    RowSelectionState,
    SortingState,
    useReactTable,
} from '@tanstack/react-table';
import { useEffect, useMemo, useState } from 'react';
import AppsTableCell from '../components/AppsTableCell';
import AppsTableHeader from '../components/AppsTableHeader';
import { AppsTableInputsCell } from '../components/AppsTableInputs';
import { AppsTableOutputsCell } from '../components/AppsTableOutputs';

const columnHelper = createColumnHelper<IBrainlifeLiteApp>();

function useAppsTableState(disabledIds: Set<string> | undefined, enableGlobalFilter: boolean) {
    const { data: apps, isLoading, isError } = useQuery(appQueries.list());

    const columns = useMemo(() => {
        const columns = [];

        columns.push(
            columnHelper.accessor('appType', {
                id: 'Type',
                sortingFn: 'text',
                size: 15,
                minSize: 15,
                maxSize: 15,
                enableSorting: true,
                cell: AppsTableCell,
                header: AppsTableHeader,
            }),
            columnHelper.accessor('name', {
                id: 'Name',
                size: 20,
                minSize: 20,
                maxSize: 20,
                cell: AppsTableCell,
                header: AppsTableHeader,
                enableGrouping: false,
                enableSorting: true,
                sortingFn: 'text',
                filterFn: 'includesString',
            }),
            columnHelper.accessor('desc', {
                id: 'Description',
                size: 10,
                minSize: 10,
                maxSize: 10,
                enableSorting: false,
                cell: AppsTableCell,
                header: AppsTableHeader,
                enableGrouping: false,
            }),
            columnHelper.accessor('inputs', {
                id: 'Inputs',
                size: 15,
                minSize: 15,
                maxSize: 15,
                enableSorting: false,
                cell: AppsTableInputsCell,
                header: AppsTableHeader,
                filterFn: (row, _columnId, filterValue) => {
                    return row.original.inputs.some((input) => getId(input.datatype) === filterValue);
                },
                enableGrouping: false,
            }),
            columnHelper.accessor('outputs', {
                id: 'Outputs',
                size: 15,
                minSize: 15,
                maxSize: 15,
                enableSorting: false,
                cell: AppsTableOutputsCell,
                header: AppsTableHeader,
                filterFn: (row, _columnId, filterValue) => {
                    return row.original.outputs.some((output) => getId(output.datatype) === filterValue);
                },
                enableGrouping: false,
            }),
            columnHelper.accessor('github', {
                id: 'Github',
                size: 10,
                minSize: 10,
                maxSize: 10,
                cell: AppsTableCell,
                header: AppsTableHeader,
                enableGrouping: false,
            })
        );

        return columns;
    }, []);

    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 20,
    });
    const [selectedItem, setSelectedItem] = useState<RowSelectionState>({});
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [grouping, setGrouping] = useState<GroupingState>([]);
    const [sorting, setSorting] = useState<SortingState>([]);
    const [globalFilter, setGlobalFilter] = useState<Set<string> | undefined>(disabledIds);

    useEffect(() => {
        setGlobalFilter(enableGlobalFilter ? disabledIds : undefined);
    }, [disabledIds, enableGlobalFilter]);

    const data = useMemo(() => {
        return [...(apps || [])];
    }, [apps]);

    const table = useReactTable({
        data: data,
        columns: columns,
        onGroupingChange: setGrouping,
        onRowSelectionChange: setSelectedItem,
        onSortingChange: setSorting,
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
        onGlobalFilterChange: setGlobalFilter,
        groupedColumnMode: false,
        enableRowSelection: (row) => {
            if (!disabledIds || !row.original._id) return true;
            return !disabledIds.has(row.original._id);
        },
        enableGlobalFilter: enableGlobalFilter,
        globalFilterFn: (row) => {
            if (!enableGlobalFilter || !disabledIds || !row.original._id) return true;
            return !disabledIds.has(row.original._id);
        },
        enableMultiRowSelection: false,
        enableSubRowSelection: true,
        state: {
            pagination: pagination,
            columnFilters: columnFilters,
            grouping: grouping,
            sorting: sorting,
            rowSelection: selectedItem,
            globalFilter: globalFilter,
        },
        initialState: {
            expanded: true,
        },
    });

    return {
        table,
        isLoading,
        isError,
    };
}

export default useAppsTableState;
