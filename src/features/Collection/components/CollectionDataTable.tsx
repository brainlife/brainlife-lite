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
                    bgcolor: 'white',
                    padding: '0.5rem 0rem',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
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
                sx={{
                    width: '100%',
                    borderRadius: 1,
                    overflowX: 'auto',
                }}
                {...tableContainerProps}
            >
                <Table size="small" sx={{ tableLayout: 'fixed', minWidth: '900px' }}>
                    <CollectionDataTableHead table={table} />
                    <CollectionDataTableBody table={table} />
                </Table>
            </TableContainer>
            <Box sx={{ height: '60px', position: 'sticky', bottom: 0, zIndex: 1000, bgcolor: 'white' }}>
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

export default CollectionDataTable;
