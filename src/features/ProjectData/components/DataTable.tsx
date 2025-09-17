import { IDataType } from '@/models/App.model';
import { IDataset } from '@models/Dataset.model';
import {
    Box,
    Button,
    FormControl,
    MenuItem,
    Pagination,
    Paper,
    Select,
    Skeleton,
    Table,
    TableContainer,
    Typography,
} from '@mui/material';
import { RowData } from '@tanstack/react-table';
import { useEffect } from 'react';
import useDataTableState from '../hooks/useDataTableState';
import DataTableBody from './DataTableBody';
import DataTableHead from './DataTableHead';
import DataTableHeaderActions from './DataTableHeaderActions';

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
    stickyFooter = false,
    tableContainerProps = {},
}: {
    onSelectItems?: (rows: IDataset[]) => void;
    showHeaderActions?: boolean;
    stickyFooter?: boolean;
    disabledDatasetIds?: Set<string>;
    tableContainerProps?: React.ComponentProps<typeof TableContainer>;
}) {
    const { table, isLoading } = useDataTableState({
        disabledDatasetIds,
        onSelectItems,
    });

    const numTotalItems = table.getRowCount();

    const totalPages = table.getPageCount();
    const pageIndex = table.getState().pagination.pageIndex;
    const rowsPerPage = table.getState().pagination.pageSize;
    const isSelectable = table.getAllColumns().some((column) => column.id === 'select');
    const hasDisabledItems = table.getAllColumns().some((column) => column.id === 'disabled');

    const onPaginate = (index: number) => {
        table.setPagination({ pageIndex: index, pageSize: rowsPerPage });
    };
    const onRowsPerPageChange = (index: number) => {
        table.setPagination({ pageIndex: 0, pageSize: index });
    };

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
        return <Skeleton sx={{ transform: 'none', transformOrigin: '0 0', height: '76vh', marginTop: '4rem' }} />;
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
                    bgcolor: 'currBgColor',
                    padding: '0.5rem 0rem',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {showHeaderActions && <DataTableHeaderActions selectedItems={selectedRows} table={table} />}
                    <Pagination
                        size="small"
                        count={totalPages}
                        boundaryCount={1}
                        siblingCount={1}
                        page={pageIndex + 1}
                        onChange={(e, value) => onPaginate(value - 1)}
                    />
                </Box>
                <Box display="flex" alignItems="center">
                    {isSelectable && hasDisabledItems && (
                        <Box mr="2">
                            <Button onClick={handleToggleShowDisabledColumns} size="small" variant="outlined">
                                {isShowingDisabledRows ? 'Show' : 'Hide'} disabled rows
                            </Button>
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
            <TableContainer component={Paper} elevation={0} {...tableContainerProps}>
                <Table size="small">
                    <DataTableHead table={table} />
                    <DataTableBody table={table} />
                </Table>
            </TableContainer>
            <Box sx={{ height: '60px' }} {...(stickyFooter ? { position: 'sticky', bottom: 0 } : {})}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        height: '100%',
                        padding: '0.5rem 0rem',
                    }}
                >
                    <Box display="flex" alignItems="center">
                        <Typography sx={{ marginRight: '0.5rem', whiteSpace: 'nowrap' }} variant="body2">
                            Rows per page
                        </Typography>
                        <Select
                            size="small"
                            type="number"
                            sx={{ width: '100px', fontSize: '12px' }}
                            onChange={(e) => onRowsPerPageChange(e.target.value)}
                            value={rowsPerPage}
                        >
                            <MenuItem value={10}>10</MenuItem>
                            <MenuItem value={20}>20</MenuItem>
                            <MenuItem value={50}>50</MenuItem>
                            <MenuItem value={100}>100</MenuItem>
                        </Select>
                    </Box>
                    <Box>
                        <Typography fontSize="14px">Total Datasets</Typography>
                        <Typography fontSize="14px">{numTotalItems}</Typography>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default DataTable;
