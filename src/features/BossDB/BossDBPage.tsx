import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import { bossDBQueries } from '@/hooks/bossDBQueries';
import { IBossDBCollection } from '@/models/BossDB.model';
import {
    Box,
    FormControl,
    MenuItem,
    Pagination,
    Paper,
    Select,
    Skeleton,
    TextField,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState, useMemo } from 'react';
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
    const { data, isLoading, isError } = useQuery(bossDBQueries.list());
    const [filteredCollections, setFilteredCollections] = useState<IBossDBCollection[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(20);

    useEffect(() => {
        if (!data) {
            setFilteredCollections([]);
            return;
        }

        if (searchTerm === '') {
            setFilteredCollections(data);
        } else {
            setFilteredCollections(
                data.filter(
                    (collection) =>
                        collection.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        collection.blurb.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        collection.species.some((species) =>
                            (typeof species === 'string' ? species : JSON.stringify(species))
                                .toLowerCase()
                                .includes(searchTerm.toLowerCase())
                        ) ||
                        collection.tags.some((tag) =>
                            (typeof tag === 'string' ? tag : JSON.stringify(tag))
                                .toLowerCase()
                                .includes(searchTerm.toLowerCase())
                        )
                )
            );
        }
        setCurrentPage(1);
    }, [searchTerm, data]);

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
                <Breadcrumbs breadcrumbs={[{ name: 'BossDB' }]} accent="datatypes" />
                <Typography color="error" variant="body2" sx={{ mt: 2 }}>
                    There was an error loading BossDB collections, please refresh the page. If the issue persists,
                    please contact the brainlife team.
                </Typography>
            </Box>
        );
    }

    if (isLoading || !data) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Breadcrumbs breadcrumbs={[{ name: 'BossDB' }]} accent="datatypes" />
                <Box sx={{ mt: 3 }}>
                    <BossDBLoadingSkeleton />
                    <BossDBLoadingSkeleton />
                    <BossDBLoadingSkeleton />
                    <BossDBLoadingSkeleton />
                </Box>
            </Box>
        );
    }

    if (data.length === 0) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Breadcrumbs breadcrumbs={[{ name: 'BossDB' }]} accent="datatypes" />
                <Typography color="warning.main" variant="body2" sx={{ mt: 2 }}>
                    No BossDB collections found
                </Typography>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 8 }}>
            <Breadcrumbs breadcrumbs={[{ name: 'BossDB' }]} accent="datatypes" />
            <Box sx={{ mt: 3 }}>
                <TextField
                    fullWidth
                    size="small"
                    variant="outlined"
                    placeholder="Search BossDB collections by name, description, species, or tags"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    sx={{ mb: 2 }}
                />

                {/* Results Summary and Controls */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', mb: 2 }}>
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
