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
import { useEffect } from 'react';
import useCollectionDataTableState from '../hooks/useCollectionDataTableState';
import CollectionDataTableBody from './CollectionDataTableBody';
import CollectionDataTableHead from './CollectionDataTableHead';

function CollectionDataTable({
    tableContainerProps = {},
}: {
    tableContainerProps?: React.ComponentProps<typeof TableContainer>;
}) {
    const { table, isLoading } = useCollectionDataTableState();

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
        table.setGrouping(['Subject / Session']);
        table.setSorting([{ id: 'Subject / Session', desc: false }]);
    }, [table]);

    if (isLoading) {
        return <Skeleton sx={{ transform: 'none', transformOrigin: '0 0' }} height="66vh" />;
    }

    return (
        <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
            {/* Top Controls Toolbar */}
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    px: 2,
                    py: 1.5,
                    borderBottom: 1,
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    flexWrap: 'wrap',
                    gap: 1.5,
                }}
            >
                <Pagination
                    size="small"
                    shape="rounded"
                    color="primary"
                    count={totalPages}
                    boundaryCount={1}
                    siblingCount={1}
                    page={pageIndex + 1}
                    onChange={(e, value) => onPaginate(value - 1)}
                />
                <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="body2" fontWeight={500} color="text.secondary">
                        Group by:
                    </Typography>
                    <FormControl size="small">
                        <Select
                            size="small"
                            displayEmpty
                            renderValue={() => {
                                if (table.getState().grouping[0]) {
                                    return (
                                        <Typography sx={{ fontSize: '0.8125rem', fontWeight: 500 }}>
                                            {table.getState().grouping[0]}
                                        </Typography>
                                    );
                                }
                                return (
                                    <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
                                        None
                                    </Typography>
                                );
                            }}
                            sx={{ fontSize: '0.8125rem', minWidth: 170, borderRadius: 1.5 }}
                            value={table.getState().grouping[0] ?? ''}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (!value) {
                                    table.resetGrouping();
                                } else {
                                    table.resetGrouping();
                                    table.getColumn(value as string)?.toggleGrouping();
                                }
                            }}
                        >
                            <MenuItem sx={{ fontSize: '0.8125rem' }} value="">
                                <em>None (No grouping)</em>
                            </MenuItem>
                            {table
                                .getAllColumns()
                                .filter((x) => x.getCanGroup())
                                .map((column) => (
                                    <MenuItem sx={{ fontSize: '0.8125rem' }} key={column.id} value={column.id}>
                                        {column.id}
                                    </MenuItem>
                                ))}
                        </Select>
                    </FormControl>
                </Box>
            </Box>

            {/* Table Content */}
            <TableContainer
                sx={{
                    width: '100%',
                    overflowX: 'auto',
                    maxHeight: '65vh',
                }}
                {...tableContainerProps}
            >
                <Table size="small" stickyHeader sx={{ tableLayout: 'fixed', minWidth: '900px' }}>
                    <CollectionDataTableHead table={table} />
                    <CollectionDataTableBody table={table} />
                </Table>
            </TableContainer>

            {/* Footer Bar */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    px: 2.5,
                    py: 1.25,
                    borderTop: 1,
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    flexWrap: 'wrap',
                    gap: 1.5,
                }}
            >
                <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="body2" color="text.secondary">
                        Rows per page:
                    </Typography>
                    <Select
                        size="small"
                        sx={{ minWidth: 80, height: 32, fontSize: '0.8125rem', borderRadius: 1.5 }}
                        onChange={(e) => onRowsPerPageChange(Number(e.target.value))}
                        value={rowsPerPage}
                    >
                        <MenuItem value={10}>10</MenuItem>
                        <MenuItem value={20}>20</MenuItem>
                        <MenuItem value={50}>50</MenuItem>
                        <MenuItem value={100}>100</MenuItem>
                    </Select>
                </Box>
                <Typography variant="body2" color="text.secondary">
                    Total Datasets: <Box component="span" fontWeight="bold" color="text.primary">{numTotalItems}</Box>
                </Typography>
            </Box>
        </Paper>
    );
}

export default CollectionDataTable;
