import { useQuery } from '@tanstack/react-query';
import {
    CellContext,
    Column,
    HeaderContext,
    OnChangeFn,
    PaginationState,
    Row,
    Table,
    createColumnHelper,
    getCoreRowModel,
    getExpandedRowModel,
    getGroupedRowModel,
    useReactTable,
} from '@tanstack/react-table';
import { useMemo } from 'react';
import { DataTableAction } from '../components/DataTableAction';
import DataTableCell from '../components/DataTableCell';
import DataTableHeader from '../components/DataTableHeader';
import { DataTableSelectCell } from '../components/DataTableSelect';
import { DataTableAnnotationsCell } from '../components/DataTableAnnotationsCell';
import DataTableDatypeCell from '../components/DataTableDatatypeCell';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import DataTableStatusCell from '../components/DataTableStatusCell';
import { getId } from '@/utils/common';
import { DatasetPaginationApi } from './useDatasetPagination';
import { appQueries } from '@/hooks/appQueries';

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

export const SUBJECT_SESSION_COLUMN_ID = 'Subject / Session';
const DEFAULT_GROUPING = [SUBJECT_SESSION_COLUMN_ID];

const columnHelper = createColumnHelper<DataTableRow>();

function useDataTableState({
    pagination,
    onSelectItems,
}: {
    pagination: DatasetPaginationApi;
    onSelectItems?: (rows: DataTableRow[]) => void;
}) {
    const { isLoading: isLoadingDatatypesMap } = useQuery(datatypeQueries.datatypeMap());
    const { data: apps, isLoading: isLoadingApps } = useQuery(appQueries.list());
    const appsMap = useMemo(() => {
        return new Map((apps ?? []).map((app) => [app._id, app]));
    }, [apps]);
    const enableSelection = Boolean(onSelectItems);

    const columns = useMemo(() => {
        if (appsMap.size === 0) return [];

        const columns = [];

        columns.push(
            columnHelper.accessor(
                ({ meta }) => {
                    const sessionString = meta?.session ? ` / ${meta?.session}` : '';
                    return `${meta?.subject || ''}${sessionString}`;
                },
                {
                    id: SUBJECT_SESSION_COLUMN_ID,
                    cell: DataTableCell,
                    header: DataTableHeader,
                    enableGrouping: true,
                }
            )
        );

        if (enableSelection) {
            columns.push(
                columnHelper.display({
                    id: 'select',
                    header: () => <></>,
                    cell: DataTableSelectCell,
                })
            );
        }

        columns.push(
            columnHelper.accessor((val) => val.status, {
                id: 'Status',
                header: () => <></>,
                cell: DataTableStatusCell,
            }),
            columnHelper.accessor((row) => getId(row.datatype), {
                id: 'Datatype',
                cell: DataTableDatypeCell,
                header: DataTableHeader,
            }),
            columnHelper.accessor(
                (val) => {
                    if (val.prov?.task?.config?._app) {
                        const appId = getId(val.prov.task.config._app);
                        if (!appId) return val.prov?.task?.name;
                        const app = appsMap.get(appId);
                        if (app) return app.name;
                        return val.prov?.task?.name;
                    } else if (val.prov?.task?.name?.includes(`upload.`)) {
                        return `Uploaded Data`;
                    } else if (val.storage === 'copy') {
                        if (val.storage_config?.storage === 'datalad') {
                            return `Datalad ${val.storage_config?.storage_config?.path}`;
                        }
                        return `${val.storage_config?.project?.name}`;
                    }
                    return val.desc ?? '';
                },
                {
                    id: 'Source',
                    cell: DataTableCell,
                    header: DataTableHeader,
                }
            ),
            columnHelper.accessor('create_date', {
                id: 'Created',
                cell: DataTableCell,
                header: DataTableHeader,
            }),
            columnHelper.accessor('size', {
                id: 'Size',
                cell: DataTableCell,
                header: DataTableHeader,
            }),
            columnHelper.accessor('tags', {
                id: 'Annotations',
                cell: DataTableAnnotationsCell,
                header: DataTableHeader,
            }),
            columnHelper.display({
                id: 'Actions',
                header: () => <></>,
                cell: DataTableAction,
            })
        );

        return columns;
    }, [enableSelection, appsMap]);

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
        onPaginationChange,
        getCoreRowModel: getCoreRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        getRowId: (row, index) => row._id ?? String(index),
        groupedColumnMode: false,
        enableSorting: false,
        defaultColumn: {
            enableGrouping: false,
        },
        manualPagination: true,
        pageCount: pagination.pageCount,
        rowCount: pagination.count,
        enableSubRowSelection: true,
        state: {
            pagination: {
                pageIndex: pagination.pageIndex,
                pageSize: pagination.pageSize,
            },
            grouping: DEFAULT_GROUPING,
            expanded: true,
        },
    });

    return {
        table,
        isLoading: pagination.isLoading || isLoadingDatatypesMap || isLoadingApps,
        isFetching: pagination.isFetching,
    };
}

export default useDataTableState;
