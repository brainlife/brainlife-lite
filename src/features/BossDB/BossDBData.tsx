import InputDebounced from '@/ui/InputDebounced';
import PaginationBar from '@/ui/PaginationBar';
import {
    Box,
    FormControl,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TablePagination,
    TableRow,
    Typography,
} from '@mui/material';
import BossDBTableActions from './components/BossDBTableActions';
import BossDBTableBody from './components/BossDBTableBody';
import BossDBTableHead from './components/BossDBTableHead';
import { useBossDBNavigation } from './contexts/BossDBNavigationContext';
import { BOSSDB_PAGE_SIZE_OPTIONS } from './contexts/BossDBNavigationContext.defs';
import useBossDBTableState from './hooks/useBossDBTableState';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

function BossDBData() {
    const { dataTableFilters, updateDataTableFilter } = useBossDBNavigation();
    const { table, collections, isLoading, isFetching, isError, experimentCount, selectedChannels, hasFilters } =
        useBossDBTableState();
    const selectedCollection = collections.includes(dataTableFilters.collection)
        ? dataTableFilters.collection
        : collections[0] ?? '';

    const pageIndex = table.getState().pagination.pageIndex;
    const pageSize = table.getState().pagination.pageSize;
    const pageCount = Math.max(1, table.getPageCount());

    if (isError) {
        return (
            <Box sx={{ py: 4 }}>
                <Typography color="error" variant="body2">
                    There was an error loading BossDB experiments or channels.
                </Typography>
            </Box>
        );
    }

    return (
        <Paper sx={{ p: 2, mt: 2, borderRadius: 2 }} variant="paper">
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'flex-end' }}>
                {collections.length > 1 && (
                    <FormControl size="small" sx={{ minWidth: 220 }}>
                        <InputLabel id="bossdb-collection-label">Collection</InputLabel>
                        <Select
                            labelId="bossdb-collection-label"
                            label="Collection"
                            value={selectedCollection}
                            onChange={(event) => updateDataTableFilter({ collection: event.target.value })}
                        >
                            {collections.map((collectionId) => (
                                <MenuItem key={collectionId} value={collectionId}>
                                    {collectionId.replace(/^bossdb:\/\//i, '')}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                )}
                <InputDebounced
                    size="small"
                    label="Subject / Session"
                    placeholder="Enter BossDB experiment name"
                    value={dataTableFilters.searchTerm}
                    onDebouncedChange={(value) => updateDataTableFilter({ searchTerm: value }, { replace: true })}
                    debounceMs={300}
                    sx={{ flex: 1, minWidth: 220 }}
                />
            </Box>

            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    bgcolor: 'background.paper',
                    py: 0.5,
                }}
            >
                <PaginationBar
                    pageIndex={pageIndex}
                    pageCount={pageCount}
                    labelText="Subject/Sessions Per Page"
                    pageSize={pageSize}
                    pageSizeOptions={BOSSDB_PAGE_SIZE_OPTIONS}
                    disabled={isFetching}
                    onPageChange={(index) => table.setPageIndex(index)}
                    onPageSizeChange={(size) => table.setPageSize(size)}
                />
                <BossDBTableActions
                    selectedChannels={selectedChannels}
                    disabled={isFetching}
                    onClearSelection={() => table.resetRowSelection()}
                />
            </Box>

            <Box>
                <TableContainer
                    component={Paper}
                    elevation={0}
                    sx={{
                        ...sleekScrollbarSx,
                        maxHeight: 'calc(100vh - 284px)',
                        overflow: 'auto',
                        opacity: isFetching && !isLoading ? 0.6 : 1,
                        transition: 'opacity 0.15s ease',
                    }}
                >
                    <Table size="small" stickyHeader>
                        <BossDBTableHead table={table} />
                        {isLoading ? (
                            <TableBody>
                                <TableRow>
                                    <TableCell colSpan={5}>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ py: 4, textAlign: 'center' }}
                                        >
                                            Loading channels…
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        ) : (
                            <TableBody>
                                <BossDBTableBody table={table} />
                            </TableBody>
                        )}
                    </Table>
                    {!isLoading && experimentCount === 0 && (
                        <Box sx={{ py: 6, textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary">
                                {hasFilters
                                    ? 'No experiments match this search.'
                                    : 'No experiments found in this collection.'}
                            </Typography>
                        </Box>
                    )}
                </TableContainer>
            </Box>
            {pageCount > 1 && (
                <Box>
                    <TablePagination
                        component="div"
                        count={experimentCount}
                        page={pageIndex}
                        onPageChange={(_event, nextPage) => table.setPageIndex(nextPage)}
                        rowsPerPage={pageSize}
                        onRowsPerPageChange={(event) => table.setPageSize(Number(event.target.value))}
                        rowsPerPageOptions={BOSSDB_PAGE_SIZE_OPTIONS}
                        disabled={isFetching}
                        slotProps={{
                            select: { disabled: isFetching },
                        }}
                        labelRowsPerPage="Subject/Sessions Per Page"
                        sx={{
                            overflow: 'visible',
                            '& .MuiTablePagination-toolbar': { minHeight: 0, pl: 0, pr: 1 },
                            '& .MuiTablePagination-spacer': { display: 'none' },
                        }}
                    />
                </Box>
            )}
        </Paper>
    );
}

export default BossDBData;
