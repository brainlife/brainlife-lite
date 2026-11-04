import AppRoutesStyles from '@/AppRoutes.styles';
import {
    Alert,
    Autocomplete,
    Popover,
    Tooltip,
    Box,
    Button,
    Chip,
    FormControl,
    IconButton,
    InputAdornment,
    InputLabel,
    LinearProgress,
    MenuItem,
    Pagination,
    Paper,
    Select,
    Skeleton,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { CircleHelp, Database, Search, SearchX, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PublicDatasetListItem from './components/PublicDatasetListItem';
import useGetPublicDatasets, { PublicDatasetSource, SOURCE_LABELS } from './hooks/useGetPublicDatasets';
import {
    DEFAULT_PUBLIC_DATASET_SORT,
    PUBLIC_DATASET_SORT_OPTIONS,
    PublicDatasetSort,
    sortPublicDatasets,
} from './publicDatasets.sort';
import { SOURCE_ICONS } from './sourceIcons';

import { useRestoreDatasetSearch } from './publicDatasetNavigation';

const SOURCES = Object.keys(SOURCE_LABELS) as PublicDatasetSource[];
const SOURCE_OPTIONS = ['all', ...SOURCES] as const;
const PAGE_SIZES = [10, 20, 50, 100];

function PublicDatasetsAggregatePage() {
    const [params, setParams] = useSearchParams();
    const [helpAnchor, setHelpAnchor] = useState<HTMLElement | null>(null);
    const resultsRef = useRef<HTMLDivElement>(null);
    const searchTerm = params.get('q') ?? '';
    const sourceFilter = SOURCE_OPTIONS.find((source) => source === params.get('source')) ?? 'all';
    const datatypeFilter = params.get('datatype') || 'all';
    // Text search also includes datatype names, so its counts must account for
    // the background datatype indexes before being presented as complete.
    const {
        data,
        isLoading,
        isError,
        isFetching,
        hasPartialError,
        failedSources,
        loadingSources,
        failedDatatypeSources,
        loadingDatatypeSources,
        retryFailedSources,
    } = useGetPublicDatasets({
        requireDatatypes: datatypeFilter !== 'all' || Boolean(searchTerm.trim()),
    });
    const sortBy: PublicDatasetSort =
        PUBLIC_DATASET_SORT_OPTIONS.find((option) => option.value === params.get('sort'))?.value ??
        (searchTerm.trim() ? 'relevance' : DEFAULT_PUBLIC_DATASET_SORT);
    const requestedPage = Math.max(1, Number(params.get('page')) || 1);
    const itemsPerPage = PAGE_SIZES.find((size) => size === Number(params.get('limit'))) ?? 20;

    const updateParams = (updates: Record<string, string | null>, resetPage = true) => {
        setParams(
            (previous) => {
                const next = new URLSearchParams(previous);
                if (resetPage) next.delete('page');
                Object.entries(updates).forEach(([key, value]) => {
                    if (value === null || value === '') next.delete(key);
                    else next.set(key, value);
                });
                return next;
            },
            { replace: true }
        );
    };
    const clearFilters = () => updateParams({ q: null, source: null, datatype: null });
    const hasActiveFilters = Boolean(searchTerm) || sourceFilter !== 'all' || datatypeFilter !== 'all';
    const datatypes = useMemo(() => Array.from(new Set(data.flatMap((dataset) => dataset.datatypes))).sort(), [data]);
    const availableDatatypes =
        datatypes.includes(datatypeFilter) || datatypeFilter === 'all' ? datatypes : [datatypeFilter, ...datatypes];
    const matchingDatasets = useMemo(() => {
        const terms = searchTerm.trim().toLowerCase().split(/\s+/).filter(Boolean);
        return data.filter((dataset) => {
            if (datatypeFilter !== 'all' && !dataset.datatypes.includes(datatypeFilter)) return false;
            const text = [
                dataset.name,
                dataset.caption,
                dataset.description,
                dataset.sourceLabel,
                dataset.id,
                ...dataset.datatypes,
                ...(dataset.tags ?? []),
            ]
                .join(' ')
                .toLowerCase();
            return terms.every((term) => text.includes(term));
        });
    }, [data, searchTerm, datatypeFilter]);
    const filteredDatasets = useMemo(
        () =>
            sortPublicDatasets(
                matchingDatasets.filter((dataset) => sourceFilter === 'all' || dataset.source === sourceFilter),
                sortBy,
                searchTerm
            ),
        [matchingDatasets, sourceFilter, sortBy, searchTerm]
    );
    const totalItems = filteredDatasets.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
    const currentPage = Math.min(Math.floor(requestedPage), totalPages);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedDatasets = filteredDatasets.slice(startIndex, startIndex + itemsPerPage);
    const scopeLoading = sourceFilter === 'all' ? isLoading : loadingSources.includes(sourceFilter);
    const scopeFailed = sourceFilter === 'all' ? isError : failedSources.includes(sourceFilter);
    const scopePartial = sourceFilter === 'all' && hasPartialError;
    const showSkeleton = scopeLoading && totalItems === 0;
    useRestoreDatasetSearch(!scopeLoading);

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 4, pb: 6, minWidth: 0 }}>
            <Stack spacing={1} sx={{ mb: 3 }}>
                <Typography component="h1" variant="h5" fontWeight={700}>
                    Public datasets
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    Explore neuroscience data across DANDI, EMBER, BossDB, OpenNeuro, and the Brainlife Dataset Library.
                </Typography>
            </Stack>

            <Paper
                variant="outlined"
                sx={{
                    p: { xs: 2, md: 3 },
                    borderRadius: 3,
                    bgcolor: 'secondary.main',
                    borderColor: 'transparent',
                    mb: 3,
                }}
            >
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems="stretch">
                    <TextField
                        fullWidth
                        value={searchTerm}
                        onChange={(event) => updateParams({ q: event.target.value })}
                        placeholder="Search datasets…"
                        inputProps={{ 'aria-label': 'Search public datasets' }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search size={21} />
                                </InputAdornment>
                            ),
                            endAdornment: (
                                <InputAdornment position="end">
                                    {searchTerm && (
                                        <IconButton
                                            aria-label="Clear search"
                                            onClick={() => updateParams({ q: null })}
                                            edge="end"
                                        >
                                            <X size={18} />
                                        </IconButton>
                                    )}
                                    <Tooltip title="Search help">
                                        <IconButton
                                            aria-label="Search help"
                                            aria-haspopup="dialog"
                                            aria-expanded={Boolean(helpAnchor)}
                                            aria-controls={helpAnchor ? 'dataset-search-help' : undefined}
                                            onClick={(event) => setHelpAnchor(event.currentTarget)}
                                            edge="end"
                                        >
                                            <CircleHelp size={18} />
                                        </IconButton>
                                    </Tooltip>
                                </InputAdornment>
                            ),
                        }}
                        sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'background.paper', borderRadius: 2 } }}
                    />
                    <Autocomplete
                        options={availableDatatypes}
                        value={datatypeFilter === 'all' ? null : datatypeFilter}
                        onChange={(_, value) => updateParams({ datatype: value })}
                        clearText="Clear datatype"
                        clearOnEscape
                        openText="Choose datatype"
                        noOptionsText="No matching datatypes"
                        sx={{ width: { xs: '100%', md: 260 }, flexShrink: 0 }}
                        renderInput={(inputParams) => (
                            <TextField
                                {...inputParams}
                                label="Datatype"
                                placeholder="All datatypes"
                                sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'background.paper', borderRadius: 2 } }}
                            />
                        )}
                    />
                </Stack>
                <Popover
                    id="dataset-search-help"
                    open={Boolean(helpAnchor)}
                    anchorEl={helpAnchor}
                    onClose={() => setHelpAnchor(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    <Box role="dialog" aria-label="Search help" sx={{ p: 2.5, maxWidth: 360 }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                            <Typography variant="subtitle1" fontWeight={600}>
                                Search tips
                            </Typography>
                            <IconButton size="small" aria-label="Close search help" onClick={() => setHelpAnchor(null)}>
                                <X size={18} />
                            </IconButton>
                        </Stack>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                            Search titles, IDs, library paths, source names, and reported datatypes. Author names are
                            available for the Dataset Library and OpenNeuro; DANDI and EMBER include contact names.
                            BossDB descriptions are searchable too.
                        </Typography>
                    </Box>
                </Popover>
                <Stack
                    direction="row"
                    useFlexGap
                    flexWrap="wrap"
                    spacing={1}
                    sx={{ mt: 2 }}
                    role="group"
                    aria-label="Filter by source"
                >
                    {SOURCE_OPTIONS.map((source) => {
                        const label = source === 'all' ? 'All sources' : SOURCE_LABELS[source];
                        const count =
                            source === 'all'
                                ? matchingDatasets.length
                                : matchingDatasets.filter((dataset) => dataset.source === source).length;
                        const loading = source === 'all' ? isLoading : loadingSources.includes(source);
                        const failed = source === 'all' ? isError : failedSources.includes(source);
                        const selected = sourceFilter === source;
                        return (
                            <Button
                                key={source}
                                aria-pressed={selected}
                                title={
                                    hasActiveFilters
                                        ? 'Datasets matching the search and datatype filters'
                                        : 'Total public datasets'
                                }
                                onClick={() => updateParams({ source: source === 'all' ? null : source })}
                                variant={selected ? 'contained' : 'outlined'}
                                disableElevation
                                startIcon={
                                    source === 'all' ? (
                                        <Database size={17} />
                                    ) : (
                                        <Box
                                            component="img"
                                            src={SOURCE_ICONS[source]}
                                            alt=""
                                            sx={{
                                                width: 20,
                                                height: 20,
                                                borderRadius: '50%',
                                                objectFit: 'contain',
                                                bgcolor: 'white',
                                            }}
                                        />
                                    )
                                }
                                sx={{
                                    textTransform: 'none',
                                    borderRadius: 2,
                                    bgcolor: selected ? 'primary.main' : 'background.paper',
                                    borderColor: selected ? 'primary.main' : 'divider',
                                    px: 1.5,
                                    py: 1,
                                }}
                            >
                                {label}
                                <Box component="span" sx={{ ml: 1, fontSize: 12, opacity: 0.8 }}>
                                    {failed
                                        ? 'Unavailable'
                                        : loading
                                          ? '…'
                                          : `${count.toLocaleString()}${source === 'all' && hasPartialError ? ' available' : ''}`}
                                </Box>
                            </Button>
                        );
                    })}
                </Stack>
                {datatypeFilter !== 'all' && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
                        Only datasets with a reported matching datatype are included. Some sources do not provide
                        datatype metadata.
                    </Typography>
                )}
                {hasActiveFilters && (
                    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center" sx={{ mt: 2 }}>
                        {searchTerm && (
                            <Chip
                                size="small"
                                label={`Search: ${searchTerm}`}
                                onDelete={() => updateParams({ q: null })}
                                sx={{ maxWidth: '100%' }}
                            />
                        )}
                        {sourceFilter !== 'all' && (
                            <Chip
                                size="small"
                                label={SOURCE_LABELS[sourceFilter]}
                                onDelete={() => updateParams({ source: null })}
                            />
                        )}
                        {datatypeFilter !== 'all' && (
                            <Chip
                                size="small"
                                label={datatypeFilter}
                                onDelete={() => updateParams({ datatype: null })}
                            />
                        )}
                        <Button size="small" onClick={clearFilters} sx={{ textTransform: 'none' }}>
                            Clear all filters
                        </Button>
                    </Stack>
                )}
            </Paper>

            {(isError || hasPartialError) && (
                <Alert
                    severity={isError ? 'error' : 'warning'}
                    sx={{ mb: 2 }}
                    action={
                        <Button
                            color="inherit"
                            size="small"
                            disabled={isFetching}
                            onClick={() => void retryFailedSources()}
                        >
                            Retry
                        </Button>
                    }
                >
                    {failedSources.map((source) => SOURCE_LABELS[source]).join(', ')} could not be loaded.
                    {!isError && ' Available results are shown below.'}
                </Alert>
            )}
            {failedDatatypeSources.some((source) => !failedSources.includes(source)) && (
                <Alert
                    severity="warning"
                    sx={{ mb: 2 }}
                    action={
                        <Button
                            color="inherit"
                            size="small"
                            disabled={isFetching}
                            onClick={() => void retryFailedSources()}
                        >
                            Retry
                        </Button>
                    }
                >
                    Datatype information for{' '}
                    {failedDatatypeSources
                        .filter((source) => !failedSources.includes(source))
                        .map((source) => SOURCE_LABELS[source])
                        .join(', ')}{' '}
                    could not be loaded. Dataset listings are available; datatype labels may be incomplete.
                </Alert>
            )}
            <Box ref={resultsRef} sx={{ scrollMarginTop: 24 }}>
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    justifyContent="space-between"
                    alignItems={{ xs: 'stretch', sm: 'center' }}
                    spacing={2}
                    sx={{ mb: 2 }}
                >
                    <Stack spacing={0.5}>
                        <Typography role="status" aria-live="polite" variant="body2" color="text.secondary">
                            {showSkeleton ? (
                                'Loading datasets…'
                            ) : totalItems > 0 ? (
                                <>
                                    <Box component="span" fontWeight={600} color="text.primary">
                                        {totalItems.toLocaleString()} {totalItems === 1 ? 'dataset' : 'datasets'}
                                        {scopeLoading
                                            ? ' loaded so far'
                                            : scopeFailed
                                              ? ' from cache'
                                              : scopePartial
                                                ? ' from available sources'
                                                : ''}
                                    </Box>{' '}
                                    · Showing {startIndex + 1}–{Math.min(startIndex + itemsPerPage, totalItems)}
                                </>
                            ) : scopeFailed ? (
                                'Dataset count unavailable'
                            ) : scopePartial ? (
                                '0 matches in available sources'
                            ) : (
                                '0 datasets'
                            )}
                        </Typography>
                        {isFetching && !showSkeleton && (
                            <Typography variant="caption" color="text.secondary">
                                {isLoading
                                    ? 'Loading more sources…'
                                    : loadingDatatypeSources.length > 0
                                      ? 'Loading datatype labels…'
                                      : 'Updating…'}
                            </Typography>
                        )}
                    </Stack>
                    <FormControl size="small" sx={{ width: { xs: '100%', sm: 220 }, flexShrink: 0 }}>
                        <InputLabel id="dataset-sort-label">Sort by</InputLabel>
                        <Select
                            labelId="dataset-sort-label"
                            label="Sort by"
                            value={sortBy}
                            onChange={(event) => updateParams({ sort: event.target.value })}
                        >
                            {PUBLIC_DATASET_SORT_OPTIONS.map((option) => (
                                <MenuItem key={option.value} value={option.value}>
                                    {option.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Stack>
                {isFetching && <LinearProgress aria-label="Loading public datasets" sx={{ mb: 2, borderRadius: 1 }} />}
                {showSkeleton ? (
                    <Stack spacing={1.5}>
                        {[0, 1, 2].map((index) => (
                            <Paper key={index} variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                                <Skeleton width="60%" height={28} />
                                <Skeleton width="90%" />
                                <Skeleton width="40%" />
                            </Paper>
                        ))}
                    </Stack>
                ) : (
                    <Stack spacing={1.5} aria-label="Dataset results" aria-busy={isFetching}>
                        {paginatedDatasets.map((dataset) => (
                            <PublicDatasetListItem key={dataset.key} dataset={dataset} />
                        ))}
                    </Stack>
                )}
                {!scopeLoading && !scopeFailed && totalItems === 0 && (
                    <Paper variant="outlined" sx={{ p: { xs: 3, md: 6 }, borderRadius: 2, textAlign: 'center' }}>
                        <SearchX size={32} aria-hidden="true" />
                        <Typography component="h2" variant="h6" sx={{ mt: 1 }}>
                            {scopePartial ? 'No matches in available sources' : 'No datasets found'}
                        </Typography>
                        <Typography color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                            {hasActiveFilters
                                ? 'Try a broader search or remove a filter to explore more datasets.'
                                : 'No datasets are available from the loaded sources.'}
                        </Typography>
                        {hasActiveFilters && (
                            <Button variant="outlined" onClick={clearFilters}>
                                Clear all filters
                            </Button>
                        )}
                    </Paper>
                )}
            </Box>
            {!showSkeleton && totalItems > 0 && (
                <Stack
                    direction="row"
                    useFlexGap
                    flexWrap="wrap"
                    spacing={2}
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{ mt: 3 }}
                >
                    <FormControl size="small" sx={{ minWidth: 140 }}>
                        <InputLabel id="dataset-page-size-label">Per page</InputLabel>
                        <Select
                            labelId="dataset-page-size-label"
                            label="Per page"
                            value={itemsPerPage}
                            onChange={(event) => updateParams({ limit: String(event.target.value) })}
                        >
                            {PAGE_SIZES.map((size) => (
                                <MenuItem key={size} value={size}>
                                    {size} datasets
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    {totalPages > 1 && (
                        <Pagination
                            count={totalPages}
                            page={currentPage}
                            color="primary"
                            shape="rounded"
                            siblingCount={0}
                            onChange={(_, page) => {
                                updateParams({ page: String(page) }, false);
                                resultsRef.current?.scrollIntoView({
                                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                                        ? 'auto'
                                        : 'smooth',
                                    block: 'start',
                                });
                            }}
                        />
                    )}
                </Stack>
            )}
        </Box>
    );
}

export default PublicDatasetsAggregatePage;
