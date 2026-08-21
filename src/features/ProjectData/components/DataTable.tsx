import {
    Box,
    FormControl,
    FormControlLabel,
    MenuItem,
    Pagination,
    Paper,
    Select,
    Switch,
    Table,
    TableContainer,
    Typography,
} from '@mui/material';
import { RowData } from '@tanstack/react-table';
import { useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import useDataTableState, { type DataTableRow } from '../hooks/useDataTableState';
import useDatasetPagination from '../hooks/useDatasetPagination';
import DataTableBody from './DataTableBody';
import DataTableHead from './DataTableHead';
import DataTableHeaderActions from './DataTableHeaderActions';
import DataTableLoadingSkeleton from './DataTableLoadingSkeleton';
import InitialPrompt from './InitialPrompt';

// This declare module statement affects all files
declare module '@tanstack/table-core' {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface TableMeta<TData extends RowData> {
        disabledDatasetIds?: Set<string>; // just for AppsTable and DataTable
    }
}

export interface IDataTableNavigation {
    rowsPerPage?: number;
    pageIndex?: number;
}

function DataTable({
    onSelectItems,
    showHeaderActions = false,
    disabledDatasetIds,
    tableContainerProps = {},
}: {
    onSelectItems?: (rows: DataTableRow[]) => void;
    showHeaderActions?: boolean;
    disabledDatasetIds?: Set<string>;
    tableContainerProps?: React.ComponentProps<typeof TableContainer>;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const [searchParams] = useSearchParams();
    const subjectId = searchParams.get('subject') ?? undefined;
    const pagination = useDatasetPagination(projectId, { subjectId });
    const { count, pageCount, pageIndex, pageSize, setPage, setPageSize } = pagination;

    const { table, isLoading, isFetching } = useDataTableState({
        pagination,
        disabledDatasetIds,
        onSelectItems,
    });

    const isSelectable = table.getAllColumns().some((column) => column.id === 'select');
    const hasDisabledItems = disabledDatasetIds && disabledDatasetIds.size > 0;

    useEffect(() => {
        table.setGrouping(['Subject / Session']);
        table.setSorting([{ id: 'Subject / Session', desc: false }]);

        if (onSelectItems) table.getColumn('select')?.setFilterValue(true);
    }, [onSelectItems, table]);

    const selectedRows = table.getSelectedRowModel().flatRows;
    useEffect(() => {
        if (onSelectItems) {
            onSelectItems(selectedRows.map((row) => row.original));
        }
    }, [onSelectItems, selectedRows]);

    const handleToggleShowDisabledColumns = () => {
        const column = table.getColumn('select');
        if (column?.getIsFiltered()) {
            column.setFilterValue(undefined);
        } else {
            // its a custom filter value so passing this as an argument should not do anything
            column!.setFilterValue(true);
        }
    };

    const isShowingDisabledRows = isSelectable && table?.getColumn('select')?.getIsFiltered();

    if (isLoading) {
        return <DataTableLoadingSkeleton />;
    }

    if (pagination.count === 0) {
        return <InitialPrompt />;
    }

    return (
        <Box>
            <Box
                sx={{
                    marginTop: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    position: 'sticky',
                    top: 0,
                    zIndex: 1000,
                    bgcolor: 'background.paper',
                    padding: '0.5rem 0rem',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {showHeaderActions && <DataTableHeaderActions selectedItems={selectedRows} table={table} />}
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
                <Box display="flex" alignItems="center">
                    {isSelectable && hasDisabledItems && (
                        <Box mr="2">
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={!isShowingDisabledRows}
                                        onChange={handleToggleShowDisabledColumns}
                                        size="small"
                                    />
                                }
                                label={
                                    <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                                        Show disabled rows
                                    </Typography>
                                }
                            />
                        </Box>
                    )}
                    <FormControl sx={{ display: 'flex', alignItems: 'center' }}>
                        <Select
                            size="small"
                            displayEmpty={true}
                            renderValue={() => {
                                if (table.getState().grouping[0]) {
                                    return (
                                        <Typography sx={{ fontSize: '12px' }}>
                                            {table.getState().grouping[0]}
                                        </Typography>
                                    );
                                }
                                return <Typography sx={{ fontSize: '12px' }}>Select an option to group</Typography>;
                            }}
                            sx={{ fontSize: '12px', width: '180px' }}
                            value={table.getState().grouping[0] ?? ''}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (!value) {
                                    table.resetGrouping();
                                } else {
                                    table.resetGrouping();
                                    table.getColumn(value)?.toggleGrouping();
                                }
                            }}
                        >
                            <MenuItem sx={{ fontSize: '12px' }} value="">
                                No grouping selected
                            </MenuItem>
                            {table
                                .getAllColumns()
                                .filter((x) => x.getCanGroup())
                                .map((column) => (
                                    <MenuItem sx={{ fontSize: '12px' }} key={column.id} value={column.id}>
                                        {column.id}
                                    </MenuItem>
                                ))}
                        </Select>
                    </FormControl>
                </Box>
            </Box>
            <TableContainer
                component={Paper}
                elevation={0}
                {...tableContainerProps}
                sx={{
                    opacity: isFetching ? 0.6 : 1,
                    transition: 'opacity 0.15s ease',
                    ...tableContainerProps.sx,
                }}
            >
                <Table size="small">
                    <DataTableHead table={table} />
                    <DataTableBody table={table} />
                </Table>
            </TableContainer>
            <Box
                sx={{
                    height: '60px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    bgcolor: 'background.paper',
                    position: 'sticky',
                    bottom: 0,
                    zIndex: 1000,
                }}
            >
                <Box display="flex" alignItems="center">
                    <Typography sx={{ marginRight: '0.5rem', fontSize: '12px', whiteSpace: 'nowrap' }} variant="body2">
                        Rows per page
                    </Typography>
                    <Select
                        size="small"
                        type="number"
                        sx={{ width: '100px', fontSize: '12px' }}
                        onChange={(e) => setPageSize(Number(e.target.value))}
                        value={pageSize}
                    >
                        <MenuItem value={10}>10</MenuItem>
                        <MenuItem value={20}>20</MenuItem>
                        <MenuItem value={50}>50</MenuItem>
                        <MenuItem value={100}>100</MenuItem>
                    </Select>
                </Box>
                <Box>
                    <Typography fontSize="14px">Total Datasets</Typography>
                    <Typography fontSize="14px">{count}</Typography>
                </Box>
            </Box>
        </Box>
    );
}
export default DataTable;
