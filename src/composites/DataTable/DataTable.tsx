import { DataTableFiltersState } from '@/domains/dataset/Dataset.helpers';
import { projectQueries } from '@/domains/project/projectQueries';
import { Box, Pagination, Paper, Stack, Table, TableContainer, TablePagination, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import useDataTableState, {
    type DataTableInstance,
    type DataTableRow,
    type DataTableRowInstance,
} from './useDataTableState';
import useDatasetPagination from '@/domains/dataset/useDatasetPagination';
import DataTableBody from './DataTableBody';
import DataTableFilters from './DataTableFilters';
import DataTableHead from './DataTableHead';
import DataTableLoadingSkeleton from './DataTableLoadingSkeleton';
import type { AddToProcessDialogComponent } from './DataTableAction';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

export interface IDataTableNavigation {
    rowsPerPage?: number;
    pageIndex?: number;
}

function DataTable({
    filters,
    updateFilter,
    clearFilters,
    onSelectItems,
    onRowClick,
    headerActions,
    addDataAction,
    AddToProcessDialog,
    tableContainerProps = {},
}: {
    filters: DataTableFiltersState;
    updateFilter: (updates: Partial<DataTableFiltersState>) => void;
    clearFilters: () => void;
    onSelectItems?: (rows: DataTableRow[]) => void;
    onRowClick?: (row: DataTableRow) => void;
    headerActions?: (selection: { selectedItems: DataTableRowInstance[]; table: DataTableInstance }) => ReactNode;
    addDataAction?: ReactNode;
    AddToProcessDialog?: AddToProcessDialogComponent;
    tableContainerProps?: React.ComponentProps<typeof TableContainer>;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const pagination = useDatasetPagination(projectId, { filters });
    const { count, pageCount, pageIndex, pageSize, setPage, setPageSize } = pagination;
    const hasActiveFilters = Object.values(filters).some((value) => !!value);
    const totalProjectCount = project?.stats?.datasets.count ?? 0;

    const { table, isLoading, isFetching } = useDataTableState({
        pagination,
        onSelectItems,
        AddToProcessDialog,
    });

    const selectedRows = table.getSelectedRowModel().flatRows;
    useEffect(() => {
        if (onSelectItems) {
            // eslint-disable-next-line react-you-might-not-need-an-effect/no-pass-data-to-parent -- the selected rows come from TanStack Table's row selection over the page the server returned, so they change on server page loads, not on one event
            onSelectItems(selectedRows.map((row) => row.original));
        }
    }, [onSelectItems, selectedRows]);

    if (isLoading) {
        return <DataTableLoadingSkeleton showAddDataAction={!!addDataAction} />;
    }

    return (
        <Paper sx={{ borderRadius: 1.5 }} elevation={0}>
            <Stack direction="row" alignItems="center" sx={{ px: 2, pt: 1.5, pb: 0.5, gap: 2 }}>
                <DataTableFilters filters={filters} updateFilter={updateFilter} clearFilters={clearFilters} />
                <Box>{addDataAction}</Box>
            </Stack>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    px: 2,
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
                    {headerActions?.({ selectedItems: selectedRows, table })}
                    <Pagination
                        size="small"
                        count={Math.max(pageCount, 1)}
                        boundaryCount={1}
                        siblingCount={1}
                        page={pageIndex + 1}
                        onChange={(_, value) => setPage(value - 1)}
                        disabled={isFetching}
                    />
                </Box>
            </Box>
            <TableContainer
                component={Paper}
                elevation={0}
                {...tableContainerProps}
                sx={{
                    ...sleekScrollbarSx,
                    opacity: isFetching ? 0.6 : 1,
                    borderRadius: 1,
                    px: 2,
                    transition: 'opacity 0.15s ease',
                    maxHeight: 'calc(100vh - 280px)',
                    overflow: 'auto',
                    ...tableContainerProps.sx,
                }}
            >
                <Table size="small" stickyHeader>
                    <DataTableHead table={table} />
                    {count > 0 && <DataTableBody table={table} onRowClick={onRowClick} />}
                </Table>
                {count === 0 && (
                    <Box sx={{ py: 6, textAlign: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                            {hasActiveFilters ? 'No datasets match these filters.' : 'No datasets in this project yet.'}
                        </Typography>
                    </Box>
                )}
            </TableContainer>
            <Box
                sx={{
                    height: '44px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pl: 2 }}>
                    <TablePagination
                        component="div"
                        count={count}
                        page={pageIndex}
                        onPageChange={(_event, nextPage) => setPage(nextPage)}
                        rowsPerPage={pageSize}
                        onRowsPerPageChange={(event) => setPageSize(Number(event.target.value))}
                        rowsPerPageOptions={[10, 20, 50, 100, 500]}
                        disabled={isFetching}
                        slotProps={{
                            select: { disabled: isFetching },
                        }}
                        sx={{
                            overflow: 'visible',
                            '& .MuiTablePagination-toolbar': { minHeight: 0, pl: 0, pr: 1 },
                            '& .MuiTablePagination-spacer': { display: 'none' },
                        }}
                    />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, pr: 2 }}>
                    {[
                        { label: 'Subjects', value: project?.stats?.datasets?.subject_count ?? 0 },
                        {
                            label: 'Datasets',
                            value: count !== totalProjectCount ? `${count} / ${totalProjectCount}` : count,
                        },
                    ].map((stat) => (
                        <Box key={stat.label} sx={{ textAlign: 'right' }}>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{
                                    display: 'block',
                                    lineHeight: 1.2,
                                    textTransform: 'uppercase',
                                }}
                            >
                                {stat.label}
                            </Typography>
                            <Typography
                                sx={{
                                    typography: 'body2',
                                    lineHeight: 1.2,
                                    fontVariantNumeric: 'tabular-nums',
                                }}
                            >
                                {typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            </Box>
        </Paper>
    );
}
export default DataTable;
