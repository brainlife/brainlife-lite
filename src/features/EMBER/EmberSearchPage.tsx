import AppRoutesStyles from '@/AppRoutes.styles';
import PaginationBar from '@/components/PaginationBar';
import { emberQueries } from '@/hooks/emberQueries';
import {
    Alert,
    Box,
    FormControl,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Skeleton,
    TablePagination,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import EMBERPageListItem from './components/EMBERPageListItem';
import { EmberNavigationProvider, EmberOrdering, useEmberNavigation } from './contexts/EmberNavigationContext';
import { EMBER_SEARCH_PAGE_SIZE_OPTIONS, EMBER_SORT_OPTIONS } from './contexts/EmberNavigationContext.defs';
import InputDebounced from '@/components/InputDebounced';

function EmberLoadingSkeleton() {
    return (
        <Paper variant="outlined" sx={{ p: 2, mb: 1, borderRadius: 0, display: 'flex', alignItems: 'center' }}>
            <Box sx={{ mr: 3, display: 'flex', justifyContent: 'center', alignItems: 'center', width: 48, height: 48 }}>
                <Skeleton variant="circular" width={48} height={48} />
            </Box>
            <Box sx={{ flexGrow: 1 }}>
                <Skeleton height={24} width="40%" sx={{ mb: 1 }} />
                <Skeleton height={16} width="25%" sx={{ mb: 1 }} />
                <Skeleton height={16} width="60%" />
            </Box>
            <Box sx={{ minWidth: 200, width: 200, ml: 2 }}>
                <Skeleton height={18} width="80%" sx={{ mb: 1 }} />
                <Skeleton height={18} width="60%" />
            </Box>
        </Paper>
    );
}

function EmberSearchPageContent() {
    const { searchRequest, updateSearchRequest } = useEmberNavigation();

    const handleSearchChange = (value: string) => {
        updateSearchRequest({ search: value.trim(), page: 1 }, { replace: true });
    };

    const {
        data: emberResponse,
        isLoading,
        isError,
        isFetching,
        isPlaceholderData,
    } = useQuery(emberQueries.list({ ...searchRequest, draft: true }));

    const currentPage = searchRequest.page;
    const itemsPerPage = searchRequest.pageSize;
    const totalItems = emberResponse?.count ?? 0;
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const handlePageChange = (_event: unknown, page: number) => {
        updateSearchRequest({ page });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleItemsPerPageChange = (newItemsPerPage: number) => {
        updateSearchRequest({ pageSize: newItemsPerPage, page: 1 });
    };

    const handleOrderingChange = (ordering: EmberOrdering) => {
        if (ordering === searchRequest.ordering) return;
        updateSearchRequest({ ordering, page: 1 });
    };

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 8 }}>
            <Typography variant="h5" color="primary.main" fontWeight={700}>
                EMBER Archive
            </Typography>
            <Box sx={{ mt: 3 }}>
                <Box
                    sx={{
                        display: 'flex',
                        gap: 2,
                        alignItems: 'center',
                        mb: 1,
                        flexWrap: { xs: 'wrap', sm: 'nowrap' },
                    }}
                >
                    <InputDebounced
                        fullWidth
                        size="small"
                        variant="outlined"
                        placeholder="Search EMBER datasets"
                        value={searchRequest.search}
                        debounceMs={300}
                        onDebouncedChange={handleSearchChange}
                    />
                    <FormControl size="small" sx={{ minWidth: 200, flexShrink: 0 }}>
                        <InputLabel id="ember-sort-label">Sort by</InputLabel>
                        <Select
                            labelId="ember-sort-label"
                            label="Sort by"
                            value={searchRequest.ordering}
                            onChange={(e) => handleOrderingChange(e.target.value as EmberOrdering)}
                        >
                            {EMBER_SORT_OPTIONS.map((option) => (
                                <MenuItem key={option.value} value={option.value}>
                                    {option.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>

                {isError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        There was an error loading EMBER datasets. Please try again.
                    </Alert>
                )}
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        mb: 1,
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PaginationBar
                            pageIndex={currentPage - 1}
                            pageCount={totalPages}
                            pageSize={itemsPerPage}
                            pageSizeOptions={EMBER_SEARCH_PAGE_SIZE_OPTIONS}
                            disabled={isPlaceholderData}
                            onPageChange={(pageIndex) => handlePageChange(null, pageIndex + 1)}
                            onPageSizeChange={handleItemsPerPageChange}
                        />
                    </Box>
                    <Box>
                        <Typography variant="body2" color="text.secondary">
                            {!isPlaceholderData && totalItems > 0 && (
                                <>
                                    Showing {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)}-
                                    {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} datasets
                                    {searchRequest.search && ` matching "${searchRequest.search}"`}
                                </>
                            )}
                        </Typography>
                    </Box>
                </Box>

                {!isLoading && !isError && !isFetching && totalItems === 0 && (
                    <Typography color="warning.main" variant="body2" sx={{ mb: 2 }}>
                        {searchRequest.search ? 'No datasets found matching your search' : 'No EMBER datasets found'}
                    </Typography>
                )}

                {isLoading && (
                    <>
                        <EmberLoadingSkeleton />
                        <EmberLoadingSkeleton />
                        <EmberLoadingSkeleton />
                    </>
                )}
                <Box aria-busy={isFetching} sx={{ opacity: isFetching ? 0.5 : 1 }}>
                    {(emberResponse?.results ?? []).map((dataset) => (
                        <EMBERPageListItem key={dataset.identifier} {...dataset} />
                    ))}
                </Box>

                {totalPages > 1 && (
                    <Box>
                        <TablePagination
                            component="div"
                            count={totalItems}
                            page={currentPage - 1}
                            onPageChange={(_event, nextPage) => handlePageChange(null, nextPage + 1)}
                            rowsPerPage={itemsPerPage}
                            onRowsPerPageChange={(event) => handleItemsPerPageChange(Number(event.target.value))}
                            rowsPerPageOptions={EMBER_SEARCH_PAGE_SIZE_OPTIONS}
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
                )}
            </Box>
        </Box>
    );
}

function EmberSearchPage() {
    return (
        <EmberNavigationProvider>
            <EmberSearchPageContent />
        </EmberNavigationProvider>
    );
}

export default EmberSearchPage;
