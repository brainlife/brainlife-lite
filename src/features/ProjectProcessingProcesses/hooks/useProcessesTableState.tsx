import { instanceQueries } from '@/domains/instance/instanceQueries';
import { IInstance } from '@/domains/instance/Instance.model';
import { useQuery } from '@tanstack/react-query';
import {
    createColumnHelper,
    getCoreRowModel,
    getGroupedRowModel,
    PaginationState,
    RowSelectionState,
    SortingState,
    useReactTable,
} from '@tanstack/react-table';
import { useEffect, useMemo, useState } from 'react';
import ProcessesTableCell from '@/features/ProjectProcessingProcesses/components/ProcessesTableCell';
import ProcessesTableHeader from '@/features/ProjectProcessingProcesses/components/ProcessesTableHeader';
import {
    ProcessesTableSelectCell,
    ProcessesTableSelectHeader,
} from '@/features/ProjectProcessingProcesses/components/ProcessesTableSelect';
import { ProcessesTableRow } from '@/features/ProjectProcessingProcesses/processesTable.types';
import { ProcessesTableFiltersState } from '@/app/ProjectProcessingNavigationContext.helpers';
import {
    buildProcessesInstanceFind,
    buildProcessesTableRow,
} from '@/features/ProjectProcessingProcesses/hooks/useProcessesTableFilters.helpers';
import { ProcessesTableLocalStorage } from '@/features/ProjectProcessingProcesses/hooks/useProcessesTableStateLocalStorage.utils';

const EMPTY_INSTANCES: IInstance[] = [];

const columnHelper = createColumnHelper<ProcessesTableRow>();

const DEFAULT_PAGE_SIZE = 1000;
const DEFAULT_SORTING: SortingState = [{ id: 'Last Updated', desc: true }];

const COLUMN_SORT_FIELD: Record<string, string> = {
    Status: 'status',
    'Process Name': 'desc',
    'Start Date': 'create_date',
    'Last Updated': 'update_date',
};

/**
 * Hook managing the processes table state and pagination.
 * Encapsulates table configuration, sorting, filtering, and row data building.
 * Receives filter callbacks from parent that use context-provided navigation.
 */
function useProcessesTableState(
    projectId: string,
    groupId: number | undefined,
    filters: ProcessesTableFiltersState,
    onFiltersChange?: (filters: ProcessesTableFiltersState) => void,
    onClearFilters?: () => void
) {
    // Table UI state
    const [sorting, setSorting] = useState<SortingState>(() =>
        projectId ? ProcessesTableLocalStorage.getData(projectId).sorting : DEFAULT_SORTING
    );
    const [sortingProjectId, setSortingProjectId] = useState(projectId);
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: DEFAULT_PAGE_SIZE,
    });

    if (sortingProjectId !== projectId) {
        setSortingProjectId(projectId);
        if (projectId) setSorting(ProcessesTableLocalStorage.getData(projectId).sorting);
    }

    // Paginated instance query
    const sort = useMemo(() => {
        const primary = sorting[0];
        if (!primary) return '-update_date';

        const field = COLUMN_SORT_FIELD[primary.id];
        if (!field) return '-update_date';

        if (primary.desc) {
            return field
                .split(' ')
                .map((part) => (part.startsWith('-') ? part : `-${part}`))
                .join(' ');
        }
        return field;
    }, [sorting]);
    const skip = pagination.pageIndex * pagination.pageSize;

    const {
        data: instancesRes,
        isLoading: instancesLoading,
        isPlaceholderData,
    } = useQuery(
        instanceQueries.project.paginated(groupId, {
            skip,
            limit: pagination.pageSize,
            sort,
            find: buildProcessesInstanceFind(filters),
        })
    );

    useEffect(() => {
        setPagination((prev) => ({ ...prev, pageIndex: 0 }));
        setRowSelection({});
    }, [instancesRes]);

    const instances = instancesRes?.instances ?? EMPTY_INSTANCES;

    const rows: ProcessesTableRow[] = useMemo(() => {
        if (instancesLoading && !isPlaceholderData) return [];

        return instances.map((instance) => buildProcessesTableRow(instance));
    }, [instances, instancesLoading, isPlaceholderData]);

    const columns = useMemo(() => {
        return [
            columnHelper.display({
                id: 'automation',
                cell: ProcessesTableCell,
                header: () => null,
                size: 32,
                enableSorting: false,
            }),
            columnHelper.display({
                id: 'select',
                cell: ProcessesTableSelectCell,
                header: ProcessesTableSelectHeader,
                size: 40,
                enableSorting: false,
            }),
            columnHelper.accessor((row) => row.instance.desc, {
                id: 'Process Name',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 200,
                enableSorting: true,
                enableGrouping: true,
            }),
            columnHelper.accessor((row) => row.appNames.join(', '), {
                id: 'App',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 220,
                enableSorting: false,
            }),
            columnHelper.accessor((row) => row.instance.create_date, {
                id: 'Start Date',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 140,
                enableSorting: true,
            }),
            columnHelper.accessor((row) => row.instance.update_date, {
                id: 'Last Updated',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 140,
                enableSorting: true,
            }),
            columnHelper.accessor((row) => row.instance.status, {
                id: 'Status',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 40,
                enableSorting: true,
            }),
        ];
    }, []);

    const hasNextPage = instances.length === pagination.pageSize;
    const filteredCount = skip + instances.length + (hasNextPage ? 1 : 0);

    const table = useReactTable({
        data: rows,
        columns,
        onSortingChange: setSorting,
        onRowSelectionChange: setRowSelection,
        onPaginationChange: setPagination,
        getCoreRowModel: getCoreRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        enableRowSelection: true,
        enableMultiRowSelection: true,
        enableSubRowSelection: false,
        groupedColumnMode: false,
        manualFiltering: true,
        manualPagination: true,
        manualSorting: true,
        rowCount: filteredCount,
        state: {
            sorting,
            rowSelection,
            pagination,
        },
        getRowId: (row) => row.instance._id ?? '',
    });

    const handleFiltersChange = (next: ProcessesTableFiltersState) => {
        onFiltersChange?.(next);
    };

    const handleClearFilters = () => {
        onClearFilters?.();
    };

    return {
        table,
        isLoading: instancesLoading && !isPlaceholderData,
        filters,
        filterOptions: {
            statuses: [],
            apps: [],
            names: [],
        },
        onFiltersChange: handleFiltersChange,
        onClearFilters: handleClearFilters,
        totalCount: filteredCount,
        filteredCount,
    };
}

export default useProcessesTableState;
