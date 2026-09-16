import AppRoutesStyles from '@/AppRoutes.styles';
import {
    Alert,
    Box,
    Button,
    FormControl,
    InputLabel,
    MenuItem,
    Pagination,
    Paper,
    Select,
    Skeleton,
    TablePagination,
    TextField,
    Typography,
} from '@mui/material';
import { Database, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import PublicDatasetListItem from './components/PublicDatasetListItem';
import useGetPublicDatasets, { PUBLIC_DATASET_DATATYPES, PublicDatasetSource } from './hooks/useGetPublicDatasets';
import {
    DEFAULT_PUBLIC_DATASET_SORT,
    PUBLIC_DATASET_SORT_OPTIONS,
    PublicDatasetSort,
    sortPublicDatasets,
} from './publicDatasets.sort';
import { SOURCE_ICONS } from './sourceIcons';

const SOURCE_FILTER_OPTIONS: { value: 'all' | PublicDatasetSource; label: string }[] = [
    { value: 'all', label: 'All sources' },
    { value: 'dandi', label: 'DANDI' },
    { value: 'ember', label: 'Ember' },
    { value: 'bossdb', label: 'BossDB' },
    { value: 'collections', label: 'OpenNeuro' },
];

function SourceFilterOption({ value, label }: { value: 'all' | PublicDatasetSource; label: string }) {
    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
            {value === 'all' ? (
                <Database size={18} />
            ) : (
                <Box
                    component="img"
                    src={SOURCE_ICONS[value]}
                    alt=""
                    sx={{ width: 18, height: 18, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                />
            )}
            {label}
        </Box>
    );
}

function PublicDatasetsLoadingSkeleton() {
    return (
        <Paper
            variant="outlined"
            sx={{ px: 2, py: 1.5, mb: 1, borderRadius: 1, display: 'flex', alignItems: 'flex-start', gap: 2 }}
        >
            <Skeleton variant="circular" width={40} height={40} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
                <Skeleton height={22} width="50%" sx={{ mb: 0.5 }} />
                <Skeleton height={16} width="80%" sx={{ mb: 0.5 }} />
                <Skeleton height={14} width="40%" />
            </Box>
        </Paper>
    );
}

function PublicDatasetsAggregatePage() {
    const { data, isLoading, isError, isFetching, hasPartialError } = useGetPublicDatasets();
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState<PublicDatasetSort>(DEFAULT_PUBLIC_DATASET_SORT);
    const [sourceFilter, setSourceFilter] = useState<(typeof SOURCE_FILTER_OPTIONS)[number]['value']>('all');
    const [datatypeFilter, setDatatypeFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(20);

    const filteredDatasets = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();
        const matches = data.filter((dataset) => {
            const matchesSource = sourceFilter === 'all' || dataset.source === sourceFilter;
            if (!matchesSource) return false;
            if (datatypeFilter !== 'all' && !dataset.datatypes.includes(datatypeFilter)) return false;
            if (!query) return true;

            return [dataset.name, dataset.caption, dataset.description, dataset.sourceLabel, dataset.id].some((value) =>
                value.toLowerCase().includes(query)
            );
        });

        return sortPublicDatasets(matches, sortBy);
    }, [data, searchTerm, sortBy, sourceFilter, datatypeFilter]);

    const { paginatedDatasets, totalPages, totalItems } = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return {
            paginatedDatasets: filteredDatasets.slice(startIndex, startIndex + itemsPerPage),
            totalPages: Math.ceil(filteredDatasets.length / itemsPerPage),
            totalItems: filteredDatasets.length,
        };
    }, [filteredDatasets, currentPage, itemsPerPage]);

    const handleSearchChange = (value: string) => {
        setSearchTerm(value);
        setCurrentPage(1);
    };

    const handleSortChange = (value: PublicDatasetSort) => {
        setSortBy(value);
        setCurrentPage(1);
    };

    const handleSourceFilterChange = (value: (typeof SOURCE_FILTER_OPTIONS)[number]['value']) => {
        setSourceFilter(value);
        setCurrentPage(1);
    };

    const handleDatatypeFilterChange = (value: string) => {
        setDatatypeFilter(value);
        setCurrentPage(1);
    };

    const hasActiveFilters = Boolean(searchTerm.trim()) || sourceFilter !== 'all' || datatypeFilter !== 'all';

    const handleClearFilters = () => {
        setSearchTerm('');
        setSourceFilter('all');
        setDatatypeFilter('all');
        setCurrentPage(1);
    };

    const handlePageChange = (_event: unknown, page: number) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleTablePageChange = (_event: unknown, page: number) => {
        setCurrentPage(page + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleItemsPerPageChange = (newItemsPerPage: number) => {
        setItemsPerPage(newItemsPerPage);
        setCurrentPage(1);
    };

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 8 }}>
            <Typography variant="h5" color="primary.main" fontWeight={700}>
                Public Datasets
            </Typography>
            <Box sx={{ mt: 3 }}>
                <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                    <TextField
                        fullWidth
                        size="medium"
                        variant="outlined"
                        placeholder="Search public datasets"
                        value={searchTerm}
                        onChange={(e) => handleSearchChange(e.target.value)}
                        sx={{ flex: 1, minWidth: 220 }}
                    />
                    <FormControl size="small" sx={{ minWidth: 220 }}>
                        <InputLabel id="public-datasets-sort-label">Sort by</InputLabel>
                        <Select
                            labelId="public-datasets-sort-label"
                            label="Sort by"
                            value={sortBy}
                            size="medium"
                            onChange={(e) => handleSortChange(e.target.value as PublicDatasetSort)}
                        >
                            {PUBLIC_DATASET_SORT_OPTIONS.map((option) => (
                                <MenuItem key={option.value} value={option.value}>
                                    {option.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>

                {isError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        There was an error loading public datasets. Please try again.
                    </Alert>
                )}
                {hasPartialError && (
                    <Alert severity="warning" sx={{ mb: 2 }}>
                        Some dataset sources could not be loaded.
                    </Alert>
                )}

                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                    <FormControl size="small" sx={{ minWidth: 220 }}>
                        <InputLabel id="public-datasets-source-filter-label">Filter by Source</InputLabel>
                        <Select
                            labelId="public-datasets-source-filter-label"
                            label="Filter by Source"
                            value={sourceFilter}
                            renderValue={(value) => {
                                const option = SOURCE_FILTER_OPTIONS.find((item) => item.value === value);
                                return option ? <SourceFilterOption value={option.value} label={option.label} /> : null;
                            }}
                            sx={{
                                '& .MuiSelect-select': { display: 'flex', alignItems: 'center' },
                            }}
                            onChange={(e) =>
                                handleSourceFilterChange(
                                    e.target.value as (typeof SOURCE_FILTER_OPTIONS)[number]['value']
                                )
                            }
                        >
                            {SOURCE_FILTER_OPTIONS.map((option) => (
                                <MenuItem key={option.value} value={option.value}>
                                    <SourceFilterOption value={option.value} label={option.label} />
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <FormControl size="small" sx={{ minWidth: 220 }}>
                        <InputLabel id="public-datasets-datatype-filter-label">Filter by Datatype</InputLabel>
                        <Select
                            labelId="public-datasets-datatype-filter-label"
                            label="Filter by Datatype"
                            value={datatypeFilter}
                            onChange={(e) => handleDatatypeFilterChange(String(e.target.value))}
                        >
                            <MenuItem value="all">All datatypes</MenuItem>
                            {PUBLIC_DATASET_DATATYPES.map((datatype) => (
                                <MenuItem key={datatype} value={datatype}>
                                    {datatype}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    {hasActiveFilters && (
                        <Button size="small" color="inherit" startIcon={<X size={16} />} onClick={handleClearFilters}>
                            Clear filters
                        </Button>
                    )}
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        my: 2,
                    }}
                >
                    <Pagination
                        count={totalPages}
                        page={currentPage}
                        onChange={handlePageChange}
                        color="primary"
                        shape="rounded"
                    />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                            {!isLoading && totalItems > 0 && (
                                <>
                                    Showing {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)}-
                                    {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} datasets
                                    {searchTerm.trim() && ` matching "${searchTerm.trim()}"`}
                                </>
                            )}
                        </Typography>
                    </Box>
                </Box>

                {!isLoading && !isError && totalItems === 0 && (
                    <Typography color="warning.main" variant="body2" sx={{ mb: 2 }}>
                        {searchTerm.trim() ? 'No datasets found matching your search' : 'No public datasets found'}
                    </Typography>
                )}

                {isLoading ? (
                    <>
                        <PublicDatasetsLoadingSkeleton />
                        <PublicDatasetsLoadingSkeleton />
                        <PublicDatasetsLoadingSkeleton />
                    </>
                ) : (
                    <Box aria-busy={isFetching}>
                        {paginatedDatasets.map((dataset) => (
                            <PublicDatasetListItem key={dataset.key} dataset={dataset} />
                        ))}
                    </Box>
                )}

                {!isLoading && totalPages > 1 && (
                    <Box>
                        <TablePagination
                            component="div"
                            count={totalItems}
                            page={currentPage - 1}
                            onPageChange={handleTablePageChange}
                            rowsPerPage={itemsPerPage}
                            onRowsPerPageChange={(event) => handleItemsPerPageChange(Number(event.target.value))}
                            rowsPerPageOptions={[10, 20, 50, 100]}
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

export default PublicDatasetsAggregatePage;
