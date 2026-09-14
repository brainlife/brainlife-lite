import AppRoutesStyles from '@/AppRoutes.styles';
import { dandiQueries } from '@/hooks/dandiQueries';
import {
    Alert,
    Box,
    FormControl,
    LinearProgress,
    MenuItem,
    Pagination,
    Paper,
    Select,
    Skeleton,
    TextField,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import DANDIPageListItem from './components/DANDIPageListItem';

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
    const [request, setRequest] = useState({ search: '', page: 1, pageSize: 20 });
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

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 8 }}>
            <Typography variant="h5" color="primary.main" fontWeight={700}>
                DANDI Archive
            </Typography>
            <Box sx={{ mt: 3 }}>
                <TextField
                    fullWidth
                    size="small"
                    variant="outlined"
                    placeholder="Search DANDI datasets"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    sx={{ mb: 2 }}
                />

                {isError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        There was an error loading DANDI datasets. Please try again.
                    </Alert>
                )}
                {isFetching ? (
                    <LinearProgress aria-label="Loading DANDI datasets" sx={{ mt: 1, mb: 3 }} />
                ) : (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            mb: 2,
                        }}
                    >
                        <Typography variant="body2" color="text.secondary">
                            {!isPlaceholderData && totalItems > 0 && (
                                <>
                                    Showing {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)}-
                                    {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} datasets
                                    {request.search && ` matching "${request.search}"`}
                                </>
                            )}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                                Items per page:
                            </Typography>
                            <FormControl size="small">
                                <Select
                                    value={itemsPerPage}
                                    onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
                                    sx={{ height: 32, fontSize: '0.875rem' }}
                                >
                                    <MenuItem value={10}>10</MenuItem>
                                    <MenuItem value={20}>20</MenuItem>
                                    <MenuItem value={50}>50</MenuItem>
                                    <MenuItem value={100}>100</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>
                    </Box>
                )}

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
                <Box aria-busy={isFetching}>
                    {(dandiResponse?.results ?? []).map((dandiset) => (
                        <DANDIPageListItem key={dandiset.identifier} {...dandiset} />
                    ))}
                </Box>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
                        <Pagination
                            disabled={isPlaceholderData}
                            count={totalPages}
                            page={currentPage}
                            onChange={handlePageChange}
                            color="primary"
                            shape="rounded"
                        />
                    </Box>
                )}
            </Box>
        </Box>
    );
}

export default DANDISearchPage;
