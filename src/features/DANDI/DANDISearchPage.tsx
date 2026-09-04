import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import { dandiQueries } from '@/hooks/dandiQueries';
import { IDandiResponse, IDandiset } from '@/models/Dandi.model';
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
    const { data, isLoading, isError } = useQuery(dandiQueries.detail());
    const [filteredDandisets, setFilteredDandisets] = useState<IDandiset[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(20);

    const dandiResponse = data as IDandiResponse;

    useEffect(() => {
        if (!dandiResponse?.results) {
            setFilteredDandisets([]);
            return;
        }

        if (searchTerm === '') {
            setFilteredDandisets(dandiResponse.results);
        } else {
            setFilteredDandisets(
                dandiResponse.results.filter(
                    (dandiset) =>
                        (dandiset.most_recent_published_version?.name || dandiset.draft_version?.name || '')
                            .toLowerCase()
                            .includes(searchTerm.toLowerCase()) ||
                        dandiset.contact_person.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        dandiset.identifier.toLowerCase().includes(searchTerm.toLowerCase())
                )
            );
        }
        setCurrentPage(1);
    }, [searchTerm, dandiResponse]);

    // Calculate pagination
    const { paginatedDandisets, totalPages, totalItems } = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        return {
            paginatedDandisets: filteredDandisets.slice(startIndex, endIndex),
            totalPages: Math.ceil(filteredDandisets.length / itemsPerPage),
            totalItems: filteredDandisets.length,
        };
    }, [filteredDandisets, currentPage, itemsPerPage]);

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
                <Breadcrumbs breadcrumbs={[{ name: 'DANDI Archive' }]} accent="datatypes" />
                <Typography color="error" variant="body2" sx={{ mt: 2 }}>
                    There was an error loading DANDI datasets, please refresh the page. If the issue persists,
                    please contact the brainlife team.
                </Typography>
            </Box>
        );
    }

    if (isLoading || !dandiResponse) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Breadcrumbs breadcrumbs={[{ name: 'DANDI Archive' }]} accent="datatypes" />
                <Box sx={{ mt: 3 }}>
                    <DANDILoadingSkeleton />
                    <DANDILoadingSkeleton />
                    <DANDILoadingSkeleton />
                    <DANDILoadingSkeleton />
                </Box>
            </Box>
        );
    }

    if (dandiResponse.results.length === 0) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Breadcrumbs breadcrumbs={[{ name: 'DANDI Archive' }]} accent="datatypes" />
                <Typography color="warning.main" variant="body2" sx={{ mt: 2 }}>
                    No DANDI datasets found
                </Typography>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 8 }}>
            <Breadcrumbs breadcrumbs={[{ name: 'DANDI Archive' }]} accent="datatypes" />
            <Box sx={{ mt: 3 }}>
                <TextField
                    fullWidth
                    size="small"
                    variant="outlined"
                    placeholder="Search DANDI datasets by name, contact person, or identifier"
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
                                {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} datasets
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
                {filteredDandisets.length === 0 && searchTerm && (
                    <Typography color="warning.main" variant="body2" sx={{ mb: 2 }}>
                        No datasets found matching your search
                    </Typography>
                )}

                {/* Results List */}
                {paginatedDandisets.map((dandiset) => (
                    <DANDIPageListItem key={dandiset.identifier} {...dandiset} />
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

export default DANDISearchPage;
