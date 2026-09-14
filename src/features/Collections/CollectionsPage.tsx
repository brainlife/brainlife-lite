import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import useGetDataladCollections from '@/hooks/useGetDataladCollections';
import { ICollection } from '@/models/Collection.model';
import { Box, FormControl, MenuItem, Pagination, Paper, Select, Skeleton, TextField, Typography } from '@mui/material';
import { useEffect, useState, useMemo } from 'react';
import CollectionsPageListItem from './components/CollectionsPageListItem';

function CollectionsLoadingSkeleton() {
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

function CollectionsPage() {
    const { data: collections, isLoading, isError } = useGetDataladCollections();
    const [filteredCollections, setFilteredCollections] = useState<ICollection[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(20);

    // Deduplicate collection groups as done in useCollectionsTableState
    const uniqueifiedCollections = useMemo(() => {
        if (!collections) return [];

        const collectionGroups = new Map<string, ICollection[]>();
        collections.forEach((collection) => {
            let key = collection.path;
            if (collection.path.startsWith('OpenNeuro/')) {
                const pathTokens = collection.path.split('/');
                pathTokens.splice(2, pathTokens.length - 2);
                key = pathTokens.join('/');
            }
            if (!key) return;

            const collectionsInMap = collectionGroups.get(key);
            if (!collectionsInMap) {
                collectionGroups.set(key, [collection]);
            } else {
                collectionGroups.set(key, [...collectionsInMap, collection]);
            }
        });

        return Array.from(collectionGroups).map(([, cols]) => {
            const sortedCollections = cols.sort((a, b) => (a?.version || '').localeCompare(b?.version || ''));
            return sortedCollections[sortedCollections.length - 1];
        });
    }, [collections]);

    useEffect(() => {
        if (!uniqueifiedCollections || uniqueifiedCollections.length === 0) {
            setFilteredCollections([]);
            return;
        }

        if (searchTerm === '') {
            setFilteredCollections(uniqueifiedCollections);
        } else {
            setFilteredCollections(
                uniqueifiedCollections.filter(
                    (col) =>
                        (col.dataset_description?.Name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                        (col.path || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                        (col.dataset_description?.Authors || []).some((author) =>
                            author.toLowerCase().includes(searchTerm.toLowerCase())
                        ) ||
                        Object.keys(col.stats?.datatypes || {}).some((dt) =>
                            dt.toLowerCase().includes(searchTerm.toLowerCase())
                        )
                )
            );
        }
        setCurrentPage(1);
    }, [searchTerm, uniqueifiedCollections]);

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

    if (isError) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Breadcrumbs breadcrumbs={[{ name: 'Dataset Library' }]} accent="datatypes" />
                <Typography color="error" variant="body2" sx={{ mt: 2 }}>
                    There was an error loading the dataset library. Please refresh the page. If the issue persists,
                    please contact the brainlife team.
                </Typography>
            </Box>
        );
    }

    if (isLoading || !collections) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Breadcrumbs breadcrumbs={[{ name: 'Dataset Library' }]} accent="datatypes" />
                <Box sx={{ mt: 3 }}>
                    <CollectionsLoadingSkeleton />
                    <CollectionsLoadingSkeleton />
                    <CollectionsLoadingSkeleton />
                    <CollectionsLoadingSkeleton />
                </Box>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 8 }}>
            <Typography variant="h5" color="primary.main" fontWeight={700}>
                Public Datasets
            </Typography>
            <Box sx={{ mt: 3 }}>
                <TextField
                    fullWidth
                    size="small"
                    variant="outlined"
                    placeholder="Search Dataset Library by name, author, path, or datatype"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    sx={{ mb: 2 }}
                />

                {/* Results Summary and Controls */}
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

                {/* No Results Message */}
                {filteredCollections.length === 0 && searchTerm && (
                    <Typography color="warning.main" variant="body2" sx={{ mb: 2 }}>
                        No collections found matching your search
                    </Typography>
                )}

                {/* Results List */}
                {paginatedCollections.map((collection) => (
                    <CollectionsPageListItem key={collection._id} {...collection} />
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

export default CollectionsPage;
