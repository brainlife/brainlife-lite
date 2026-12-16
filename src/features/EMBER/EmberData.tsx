import InputDebounced from '@/ui/InputDebounced';
import PaginationBar from '@/ui/PaginationBar';
import { emberQueries } from '@/domains/ember/emberQueries';
import {
    Box,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TablePagination,
    TableRow,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import EmberTableActions from './components/EmberTableActions';
import EmberTableBody from './components/EmberTableBody';
import EmberTableHead from './components/EmberTableHead';
import { useEmberNavigation } from './contexts/EmberNavigationContext';
import { EMBER_FILE_TYPE_OPTIONS, EMBER_PAGE_SIZE_OPTIONS } from './contexts/EmberNavigationContext.defs';
import useEmberTableState from './hooks/useEmberTableState';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

function EmberData() {
    const { identifier, dataTableFilters, updateDataTableFilter } = useEmberNavigation();
    const { data: dandiset } = useQuery(emberQueries.detail(identifier));
    const defaultVersion = dandiset?.most_recent_published_version?.version || dandiset?.draft_version?.version || '';
    const version = dataTableFilters.version || defaultVersion;

    const { data: versionsData } = useQuery(emberQueries.versions(identifier || ''));

    const { table, isLoading, isFetching, isError, assetCount, selectedAssetIds, assetDatatypes } = useEmberTableState({
        defaultVersion,
    });

    const pageIndex = table.getState().pagination.pageIndex;
    const pageSize = table.getState().pagination.pageSize;
    const pageCount = Math.max(1, table.getPageCount());
    const hasFilters = Boolean(dataTableFilters.searchTerm || dataTableFilters.fileType);

    if (isError) {
        return (
            <Box sx={{ py: 4 }}>
                <Typography color="error" variant="body2">
                    There was an error loading assets for this version.
                </Typography>
            </Box>
        );
    }

    return (
        <Paper sx={{ p: 2, mt: 2, borderRadius: 2 }} variant="paper">
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'flex-end' }}>
                <FormControl size="small" sx={{ minWidth: 220 }}>
                    <InputLabel>Version</InputLabel>
                    <Select
                        label="Version"
                        value={version}
                        onChange={(event) => updateDataTableFilter({ version: event.target.value })}
                    >
                        {(versionsData?.results || []).map((item) => (
                            <MenuItem key={item.version} value={item.version}>
                                {item.version === 'draft' ? 'Draft' : `v${item.version} (${item.status})`}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <InputDebounced
                    size="small"
                    label="Search"
                    placeholder="Search subjects, sessions, or filenames"
                    value={dataTableFilters.searchTerm}
                    onDebouncedChange={(value) => updateDataTableFilter({ searchTerm: value }, { replace: true })}
                    debounceMs={300}
                    sx={{ flex: 1, minWidth: 220 }}
                />
                <FormControl size="small" sx={{ minWidth: 140 }}>
                    <InputLabel>File type</InputLabel>
                    <Select
                        label="File type"
                        value={dataTableFilters.fileType}
                        onChange={(event) => updateDataTableFilter({ fileType: event.target.value })}
                    >
                        <MenuItem value="">All types</MenuItem>
                        {EMBER_FILE_TYPE_OPTIONS.map((type) => (
                            <MenuItem key={type} value={type}>
                                {type}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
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
                    pageSize={pageSize}
                    pageSizeOptions={EMBER_PAGE_SIZE_OPTIONS}
                    disabled={isFetching}
                    onPageChange={(index) => table.setPageIndex(index)}
                    onPageSizeChange={(size) => table.setPageSize(size)}
                />
                <EmberTableActions
                    selectedAssetIds={selectedAssetIds}
                    assetDatatypes={assetDatatypes}
                    identifier={identifier || ''}
                    dandiset={dandiset}
                    version={version}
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
                        <EmberTableHead table={table} />
                        {isLoading ? (
                            <TableBody>
                                <TableRow>
                                    <TableCell colSpan={4}>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ py: 4, textAlign: 'center' }}
                                        >
                                            Loading assets…
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        ) : (
                            <EmberTableBody table={table} />
                        )}
                    </Table>
                    {!isLoading && assetCount === 0 && (
                        <Box sx={{ py: 6, textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary">
                                {hasFilters ? 'No assets match these filters.' : 'No assets found in this version.'}
                            </Typography>
                        </Box>
                    )}
                </TableContainer>
            </Box>
            <Box>
                <TablePagination
                    component="div"
                    count={assetCount}
                    page={pageIndex}
                    onPageChange={(_event, nextPage) => table.setPageIndex(nextPage)}
                    rowsPerPage={pageSize}
                    onRowsPerPageChange={(event) => table.setPageSize(Number(event.target.value))}
                    rowsPerPageOptions={EMBER_PAGE_SIZE_OPTIONS}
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
        </Paper>
    );
}

export default EmberData;
