import AppRoutesStyles from '@/AppRoutes.styles';
import { dandiQueries } from '@/hooks/dandiQueries';
import {
    Alert,
    Box,
    FormControl,
    InputLabel,
    LinearProgress,
    MenuItem,
    Pagination,
    Paper,
    Select,
    Skeleton,
    TablePagination,
    TextField,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import DANDIPageListItem from './components/DANDIPageListItem';
import PaginationBar from '@/components/PaginationBar';

type DandiOrdering = 'id' | '-id' | 'modified' | '-modified' | 'name' | '-name' | 'size' | '-size' | 'stars' | '-stars';

const DANDI_SORT_OPTIONS: { value: DandiOrdering; label: string }[] = [
    { value: '-modified', label: 'Modified (newest)' },
    { value: 'modified', label: 'Modified (oldest)' },
    { value: 'id', label: 'ID (ascending)' },
    { value: '-id', label: 'ID (descending)' },
    { value: 'name', label: 'Name (A - Z)' },
    { value: '-name', label: 'Name (Z - A)' },
    { value: '-size', label: 'Size (largest)' },
    { value: 'size', label: 'Size (smallest)' },
    { value: '-stars', label: 'Most starred' },
    { value: 'stars', label: 'Least starred' },
];

function DANDILoadingSkeleton() {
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

function DANDISearchPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [request, setRequest] = useState<{
        search: string;
        page: number;
        pageSize: number;
        ordering: DandiOrdering;
    }>({ search: '', page: 1, pageSize: 10, ordering: '-modified' });
    const {
        data: dandiResponse,
        isLoading,
        isError,
        isFetching,
        isPlaceholderData,
    } = useQuery(dandiQueries.list({ ...request, draft: true }));

    const currentPage = request.page;
    const itemsPerPage = request.pageSize;
    const totalItems = dandiResponse?.count ?? 0;
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setRequest((previous) =>
                previous.search === searchTerm.trim() ? previous : { ...previous, search: searchTerm.trim(), page: 1 }
            );
        }, 300);
        return () => window.clearTimeout(timer);
    }, [searchTerm]);

    const handlePageChange = (_event: unknown, page: number) => {
        setRequest((previous) => ({ ...previous, page }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleItemsPerPageChange = (newItemsPerPage: number) => {
        setRequest((previous) => ({ ...previous, pageSize: newItemsPerPage, page: 1 }));
    };

    const handleOrderingChange = (ordering: DandiOrdering) => {
        setRequest((previous) => (previous.ordering === ordering ? previous : { ...previous, ordering, page: 1 }));
    };

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 8 }}>
            <Typography variant="h5" color="primary.main" fontWeight={700}>
                DANDI Archive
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
                    <TextField
                        fullWidth
                        size="small"
                        variant="outlined"
                        placeholder="Search DANDI datasets"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <FormControl size="small" sx={{ minWidth: 200, flexShrink: 0 }}>
                        <InputLabel id="dandi-sort-label">Sort by</InputLabel>
                        <Select
                            labelId="dandi-sort-label"
                            label="Sort by"
                            value={request.ordering}
                            onChange={(e) => handleOrderingChange(e.target.value as DandiOrdering)}
                        >
                            {DANDI_SORT_OPTIONS.map((option) => (
                                <MenuItem key={option.value} value={option.value}>
                                    {option.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>

                {isError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        There was an error loading DANDI datasets. Please try again.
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
                            pageSizeOptions={[10, 20, 50, 100]}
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
                                    {request.search && ` matching "${request.search}"`}
                                </>
                            )}
                        </Typography>
                    </Box>
                </Box>

                {/* No Results Message */}
                {!isLoading && !isError && !isFetching && totalItems === 0 && (
                    <Typography color="warning.main" variant="body2" sx={{ mb: 2 }}>
                        {request.search ? 'No datasets found matching your search' : 'No DANDI datasets found'}
                    </Typography>
                )}

                {/* Results List */}
                {isLoading && (
                    <>
                        <DANDILoadingSkeleton />
                        <DANDILoadingSkeleton />
                        <DANDILoadingSkeleton />
                    </>
                )}
                <Box aria-busy={isFetching} sx={{ opacity: isFetching ? 0.5 : 1 }}>
                    {(dandiResponse?.results ?? []).map((dandiset) => (
                        <DANDIPageListItem key={dandiset.identifier} {...dandiset} />
                    ))}
                </Box>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <Box>
                        <TablePagination
                            component="div"
                            count={totalItems}
                            page={currentPage - 1}
                            onPageChange={(_event, nextPage) => handlePageChange(null, nextPage + 1)}
                            rowsPerPage={itemsPerPage}
                            onRowsPerPageChange={(event) => handleItemsPerPageChange(Number(event.target.value))}
                            rowsPerPageOptions={[10, 20, 50, 100]}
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

export default DANDISearchPage;
