import { Box, MenuItem, Pagination, Paper, Select, Skeleton, Table, TableContainer, Typography } from '@mui/material';
import useCollectionsTableState from '../hooks/useCollectionsTableState';
import CollectionsTableBody from './CollectionsTableBody';
import CollectionsTableHead from './CollectionsTableHead';

function CollectionsTable() {
    const { table, isLoading } = useCollectionsTableState();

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

    if (isLoading) {
        return (
            <Skeleton
                sx={{ transformOrigin: '0 0', transform: 'none', marginTop: '4rem' }}
                width="100%"
                height="76vh"
            />
        );
    }

    return (
        <Box>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    position: 'sticky',
                    top: 0,
                    zIndex: 1000,
                    backgroundColor: 'background.paper',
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
            </Box>
            <TableContainer component={Paper} elevation={0}>
                <Table size="small">
                    <CollectionsTableHead table={table} />
                    <CollectionsTableBody table={table} />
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
                    backgroundColor: 'background.paper',
                    padding: '1rem',
                }}
            >
                <Box display="flex" alignItems="center">
                    <Typography variant="body2" whiteSpace="nowrap" sx={{ marginRight: '0.5rem', fontSize: '12px' }}>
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
                    <Typography fontSize="14px">Total Collections</Typography>
                    <Typography fontSize="14px">{numTotalItems}</Typography>
                </Box>
            </Box>
        </Box>
    );
}

export default CollectionsTable;
