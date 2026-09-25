import InputDebounced from '@/components/InputDebounced';
import PaginationBar from '@/components/PaginationBar';
import { dandiQueries } from '@/hooks/dandiQueries';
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
import DANDITableActions from './components/DANDITableActions';
import DANDITableBody from './components/DANDITableBody';
import DANDITableHead from './components/DANDITableHead';
import { useDANDINavigation } from './contexts/DANDINavigationContext';
import { DANDI_FILE_TYPE_OPTIONS, DANDI_PAGE_SIZE_OPTIONS } from './contexts/DANDINavigationContext.defs';
import useDANDITableState from './hooks/useDANDITableState';

function DANDIData() {
    const { identifier, dataTableFilters, updateDataTableFilter } = useDANDINavigation();
    const { data: dandiset } = useQuery(dandiQueries.detail(identifier));
    const defaultVersion = dandiset?.most_recent_published_version?.version || dandiset?.draft_version?.version || '';
    const version = dataTableFilters.version || defaultVersion;

    const { data: versionsData } = useQuery(dandiQueries.versions(identifier || ''));
    const versions = versionsData?.results ?? [];
    const selectedVersion = versions.some((item) => item.version === version) ? version : '';

    const { table, isLoading, isFetching, isError, assetCount, selectedAssetIds, assetDatatypes } = useDANDITableState({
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
        <Box sx={{ pt: 2, pb: 4 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'flex-end' }}>
                <FormControl size="small" sx={{ minWidth: 220 }}>
                    <InputLabel>Version</InputLabel>
                    <Select
                        label="Version"
                        value={selectedVersion}
                        disabled={versions.length === 0}
                        onChange={(event) => updateDataTableFilter({ version: event.target.value })}
                    >
                        {versions.map((item) => (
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
                        {DANDI_FILE_TYPE_OPTIONS.map((type) => (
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
                    pageSizeOptions={DANDI_PAGE_SIZE_OPTIONS}
                    disabled={isFetching}
                    onPageChange={(index) => table.setPageIndex(index)}
                    onPageSizeChange={(size) => table.setPageSize(size)}
                />
                <DANDITableActions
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
                    className="sleek-scrollbar"
                    sx={{
                        maxHeight: 'calc(100vh - 284px)',
                        overflow: 'auto',
                        opacity: isFetching && !isLoading ? 0.6 : 1,
                        transition: 'opacity 0.15s ease',
                    }}
                >
                    <Table size="small" stickyHeader>
                        <DANDITableHead table={table} />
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
                            <DANDITableBody table={table} />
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
                    rowsPerPageOptions={DANDI_PAGE_SIZE_OPTIONS}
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
        </Box>
    );
}

export default DANDIData;
