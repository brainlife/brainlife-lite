import { IApp } from '@/models/App.model';
import {
    Box,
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
import { memo, useEffect } from 'react';
import useAppsTableState from '../hooks/useAppsTableState';
import AppsTableBody from './AppsTableBody';
import AppsTableHead from './AppsTableHead';

function AppsTable({
    onSelectItem,
    stickyFooter = true,
    disabledIds,
    tableContainerProps = {},
}: {
    onSelectItem?: (row: IApp | undefined) => void;
    stickyFooter?: boolean;
    disabledIds?: Set<string>;
    tableContainerProps?: Record<string, unknown>;
}) {
    const { table, isLoading, isError } = useAppsTableState({ disabledIds, onSelectItem });

    const totalPages = table.getPageCount();
    const pageIndex = table.getState().pagination.pageIndex;
    const onPaginate = (pageIndex: number) => {
        table.setPageIndex(pageIndex);
    };
    const rowsPerPage = table.getState().pagination.pageSize;
    const onRowsPerPageChange = (rowsPerPage: number) => {
        table.setPageSize(rowsPerPage);
    };
    const numTotalItems = table.getRowCount();

    useEffect(() => {
        table.setGrouping(['Type']);
        table.setSorting([{ id: 'Type', desc: false }]);

        if (onSelectItem) table.getColumn('select')?.setFilterValue(true);
    }, [onSelectItem, table]);

    useEffect(() => {
        if (!onSelectItem) return;
        const row = table.getSelectedRowModel().flatRows[0];
        if (!row) {
            onSelectItem(undefined);
            return;
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { appType, ...app } = row.original;
        onSelectItem(app);
    }, [onSelectItem, table]);

    const handleToggleShowDisabledColumns = () => {
        const column = table.getColumn('select');
        if (column?.getIsFiltered()) {
            column.setFilterValue(undefined);
        } else {
            // its a custom filter value so passing this as an argument should not do anything
            column!.setFilterValue(true);
        }
    };

    if (isLoading) {
        return (
            <Box sx={{ marginTop: '4rem' }}>
                <Skeleton sx={{ transformOrigin: '0 0', transform: 'none' }} width="100%" height="76vh" />
            </Box>
        );
    }

    if (isError) {
        return (
            <Typography variant="body2" color="error">
                There was an error
            </Typography>
        );
    }

    return (
        <Box sx={{ marginBottom: '4rem' }}>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    position: 'sticky',
                    top: 0,
                    zIndex: 1000,
                    backgroundColor: 'white',
                    padding: '1rem',
                }}
            >
                <Pagination
                    size="small"
                    count={totalPages}
                    boundaryCount={1}
                    siblingCount={1}
                    page={pageIndex + 1}
                    onChange={(e, value) => onPaginate(value - 1)}
                />
                <FormControl sx={{ display: 'flex', alignItems: 'center' }}>
                    <Select
                        size="small"
                        displayEmpty={true}
                        renderValue={() => {
                            if (table.getState().grouping[0]) {
                                return (
                                    <Typography sx={{ fontSize: '12px' }}>{table.getState().grouping[0]}</Typography>
                                );
                            }
                            return <Typography sx={{ fontSize: '12px' }}>Group by value</Typography>;
                        }}
                        sx={{ fontSize: '12px', width: '180px' }}
                        value={table.getState().grouping[0]}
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
            <TableContainer
                sx={{ overflow: 'auto', scrollbarColor: 'grey white' }}
                component={Paper}
                elevation={0}
                {...tableContainerProps}
            >
                <Table size="small">
                    <AppsTableHead table={table} />
                    <AppsTableBody table={table} />
                </Table>
            </TableContainer>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '1rem',
                    position: 'sticky',
                    bottom: 0,
                    backgroundColor: 'white',
                    padding: '1rem',
                }}
            >
                <Box display="flex" alignItems="center">
                    <Typography variant="body2" sx={{ marginRight: '0.5rem', fontSize: '12px', whiteSpace: 'nowrap' }}>
                        Rows per page
                    </Typography>
                    <Select
                        size="small"
                        sx={{ width: '100px', fontSize: '12px' }}
                        type="number"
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
                    <Typography fontSize="14px">Total Apps</Typography>
                    <Typography fontSize="14px">{numTotalItems}</Typography>
                </Box>
            </Box>
        </Box>
    );
}

const MemoizedAppsTable = memo(AppsTable);

export default MemoizedAppsTable;
