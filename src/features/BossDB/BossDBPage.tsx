import AppRoutesStyles from '@/AppRoutes.styles';
import { bossDBQueries } from '@/hooks/bossDBQueries';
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
import { useMemo, useState } from 'react';
import BossDBPageListItem from './components/BossDBPageListItem';

function BossDBLoadingSkeleton() {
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

function BossDBPage() {
    const { data, isLoading, isError, isFetching } = useQuery(bossDBQueries.list());
    const [searchTerm, setSearchTerm] = useState('');

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(20);

    const filteredCollections = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();
        return (data ?? []).filter(
            (collection) =>
                !query ||
                [collection.name, collection.blurb, ...collection.species, ...collection.tags].some((value) =>
                    (typeof value === 'string' ? value : JSON.stringify(value) ?? '').toLowerCase().includes(query)
                )
        );
    }, [data, searchTerm]);

    // Calculate pagination
    const { paginatedCollections, totalPages, totalItems } = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        return {
            paginatedCollections: filteredCollections.slice(startIndex, endIndex),
            totalPages: Math.ceil(filteredCollections.length / itemsPerPage),
            totalItems: filteredCollections.length,
        };
    }, [filteredCollections, currentPage, itemsPerPage]);

    const handlePageChange = (_event: unknown, page: number) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleItemsPerPageChange = (newItemsPerPage: number) => {
        setItemsPerPage(newItemsPerPage);
        setCurrentPage(1);
    };

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 8 }}>
            <Typography variant="h5" color="primary.main" fontWeight={700}>
                BossDB Archive
            </Typography>
            <Box sx={{ mt: 3 }}>
                <TextField
                    fullWidth
                    size="small"
                    variant="outlined"
                    placeholder="Search BossDB collections by name, description, species, or tags"
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                    }}
                    sx={{ mb: 2 }}
                />

                {isError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        There was an error loading BossDB collections. Please try again.
                    </Alert>
                )}
                {isFetching ? (
                    <LinearProgress aria-label="Loading BossDB collections" sx={{ mt: 1, mb: 3 }} />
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
                            {totalItems > 0 && (
                                <>
                                    Showing {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)}-
                                    {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} collections
                                    {searchTerm && ` matching "${searchTerm}"`}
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
                {!isLoading && !isError && filteredCollections.length === 0 && (
                    <Typography color="warning.main" variant="body2" sx={{ mb: 2 }}>
                        {searchTerm ? 'No collections found matching your search' : 'No BossDB collections found'}
                    </Typography>
                )}

                {/* Results List */}
                {isLoading && (
                    <>
                        <BossDBLoadingSkeleton />
                        <BossDBLoadingSkeleton />
                        <BossDBLoadingSkeleton />
                    </>
                )}
                {paginatedCollections.map((collection) => (
                    <BossDBPageListItem key={collection.id} {...collection} />
                ))}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
                        <Pagination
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

export default BossDBPage;
