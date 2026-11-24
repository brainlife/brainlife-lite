import CatalogLayout from '@/components/Layout/CatalogLayout';
import PageSectionList from '@/components/Layout/PageSectionList';
import {
    Alert,
    Box,
    Button,
    Divider,
    LinearProgress,
    Pagination,
    Paper,
    Skeleton,
    Stack,
    TablePagination,
    Typography,
} from '@mui/material';
import { useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import PublicDatasetListItem from './components/PublicDatasetListItem';
import PublicDatasetsAggregateFilters from './components/PublicDatasetsAggregateFilters';
import useGetPublicDatasets, { PublicDatasetSource, SOURCE_LABELS } from './hooks/useGetPublicDatasets';
import usePublicDatasetKeywords from './hooks/usePublicDatasetKeywords';
import { useRestoreDatasetSearch } from './publicDatasetNavigation';

const PAGE_SIZES = [10, 20, 50, 100];

function PublicDatasetsAggregatePage() {
    const [params, setParams] = useSearchParams();
    const resultsRef = useRef<HTMLDivElement>(null);
    const searchTerm = params.get('q') ?? '';
    const sourceParam = params.get('source');
    const sourceFilter: PublicDatasetSource | 'all' =
        sourceParam && sourceParam in SOURCE_LABELS ? (sourceParam as PublicDatasetSource) : 'all';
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
        retryFailedSources,
    } = useGetPublicDatasets({
        requireDatatypes: datatypeFilter !== 'all' || Boolean(searchTerm.trim()),
    });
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
                ...(dataset.keywords ?? []),
                ...(dataset.tags ?? []),
            ]
                .join(' ')
                .toLowerCase();
            return terms.every((term) => text.includes(term));
        });
    }, [data, searchTerm, datatypeFilter]);
    const filteredDatasets = useMemo(
        () => matchingDatasets.filter((dataset) => sourceFilter === 'all' || dataset.source === sourceFilter),
        [matchingDatasets, sourceFilter]
    );
    const totalItems = filteredDatasets.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
    const currentPage = Math.min(Math.floor(requestedPage), totalPages);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedDatasets = filteredDatasets.slice(startIndex, startIndex + itemsPerPage);
    const keywordsByKey = usePublicDatasetKeywords(paginatedDatasets);
    const scopeLoading = sourceFilter === 'all' ? isLoading : loadingSources.includes(sourceFilter);
    const scopeFailed = sourceFilter === 'all' ? isError : failedSources.includes(sourceFilter);
    const scopePartial = sourceFilter === 'all' && hasPartialError;
    const showSkeleton = scopeLoading && totalItems === 0;
    useRestoreDatasetSearch(!scopeLoading);
    const datatypeFailures = failedDatatypeSources.filter((source) => !failedSources.includes(source));
    const changePage = (page: number) => {
        updateParams({ page: page <= 1 ? null : String(page) }, false);
        resultsRef.current?.scrollIntoView({
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            block: 'start',
        });
    };

    return (
        <CatalogLayout
            title="Public datasets"
            description="Explore neuroscience data across DANDI, EMBER, BossDB, OpenNeuro, and the brainlife.io Dataset Library."
            filters={
                <PublicDatasetsAggregateFilters
                    searchTerm={searchTerm}
                    sourceFilter={sourceFilter}
                    datatypeFilter={datatypeFilter}
                    availableDatatypes={availableDatatypes}
                    matchingDatasets={matchingDatasets}
                    loadingSources={loadingSources}
                    failedSources={failedSources}
                    isLoading={isLoading}
                    isError={isError}
                    hasPartialError={hasPartialError}
                    hasActiveFilters={hasActiveFilters}
                    onSearchChange={(value) => updateParams({ q: value || null })}
                    onDatatypeChange={(value) => updateParams({ datatype: value })}
                    onSourceChange={(source) => updateParams({ source: source === 'all' ? null : source })}
                    onClearFilters={clearFilters}
                />
            }
            extras={
                isError || hasPartialError || datatypeFailures.length > 0 ? (
                    <Stack spacing={2}>
                        {(isError || hasPartialError) && (
                            <Alert
                                severity={isError ? 'error' : 'warning'}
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
                        {datatypeFailures.length > 0 && (
                            <Alert
                                severity="warning"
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
                                {datatypeFailures.map((source) => SOURCE_LABELS[source]).join(', ')} could not be
                                loaded. Dataset listings are available; datatype labels may be incomplete.
                            </Alert>
                        )}
                    </Stack>
                ) : undefined
            }
        >
            <Box ref={resultsRef} sx={{ scrollMarginTop: 24 }}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2,
                        mb: 2,
                        flexWrap: 'wrap',
                    }}
                >
                    {isFetching || scopeLoading ? (
                        <LinearProgress aria-label="Loading public datasets" sx={{ flex: 1, borderRadius: 1 }} />
                    ) : (
                        <>
                            {totalItems > 0 && (
                                <Pagination
                                    size="small"
                                    count={Math.max(totalPages, 1)}
                                    boundaryCount={1}
                                    siblingCount={1}
                                    page={currentPage}
                                    onChange={(_, value) => changePage(value)}
                                />
                            )}
                            <Typography
                                role="status"
                                aria-live="polite"
                                variant="body2"
                                color="text.secondary"
                                sx={{ ml: 'auto' }}
                            >
                                {totalItems > 0 ? (
                                    <>
                                        <Box component="span" fontWeight={600} color="text.primary">
                                            {totalItems.toLocaleString()} {totalItems === 1 ? 'dataset' : 'datasets'}
                                            {scopeFailed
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
                        </>
                    )}
                </Box>
                {showSkeleton ? (
                    <Paper elevation={0} sx={{ overflow: 'hidden' }}>
                        <Stack divider={<Divider />}>
                            {[0, 1, 2].map((index) => (
                                <Box key={index} sx={{ display: 'flex', gap: 1.5, p: 2 }}>
                                    <Skeleton variant="rounded" width={40} height={40} />
                                    <Stack spacing={0.5} sx={{ flex: 1 }}>
                                        <Skeleton variant="text" width="48%" height={22} />
                                        <Skeleton variant="text" width="80%" height={16} />
                                    </Stack>
                                </Box>
                            ))}
                        </Stack>
                    </Paper>
                ) : totalItems > 0 ? (
                    <Box
                        aria-label="Dataset results"
                        aria-busy={isFetching}
                        sx={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity 0.15s ease' }}
                    >
                        <PageSectionList>
                            {paginatedDatasets.map((dataset) => (
                                <PublicDatasetListItem
                                    key={dataset.key}
                                    dataset={dataset}
                                    keywords={keywordsByKey.get(dataset.key)}
                                />
                            ))}
                        </PageSectionList>
                    </Box>
                ) : !scopeLoading && !scopeFailed ? (
                    <Alert
                        severity="info"
                        action={
                            hasActiveFilters ? (
                                <Button color="inherit" size="small" onClick={clearFilters}>
                                    Clear filters
                                </Button>
                            ) : undefined
                        }
                    >
                        {scopePartial
                            ? 'No matches in available sources.'
                            : hasActiveFilters
                              ? 'No datasets found. Try a broader search or remove a filter.'
                              : 'No datasets are available from the loaded sources.'}
                    </Alert>
                ) : null}
                {!showSkeleton && totalItems > 0 && (
                    <Box sx={{ display: 'flex', alignItems: 'center', pt: 1 }}>
                        <TablePagination
                            component="div"
                            count={totalItems}
                            page={currentPage - 1}
                            onPageChange={(_event, nextPage) => changePage(nextPage + 1)}
                            rowsPerPage={itemsPerPage}
                            onRowsPerPageChange={(event) => updateParams({ limit: String(event.target.value) })}
                            rowsPerPageOptions={PAGE_SIZES}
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
        </CatalogLayout>
    );
}

export default PublicDatasetsAggregatePage;
