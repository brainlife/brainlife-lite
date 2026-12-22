import CatalogLayout from '@/ui/Layout/CatalogLayout';
import PageSectionList from '@/ui/Layout/PageSectionList';
import { Alert, Box, Button, Divider, Paper, Skeleton, Stack, TablePagination } from '@mui/material';
import { useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import PublicDatasetsAggregateAlerts from './components/PublicDatasetsAggregateAlerts';
import PublicDatasetsResultsHeader from './components/PublicDatasetsResultsHeader';
import PublicDatasetListItem from './components/PublicDatasetListItem';
import PublicDatasetsAggregateFilters from './components/PublicDatasetsAggregateFilters';
import useGetPublicDatasets, { PublicDataset, PublicDatasetSource, SOURCE_LABELS } from './hooks/useGetPublicDatasets';
import usePublicDatasetKeywords from './hooks/usePublicDatasetKeywords';
import { useRestoreDatasetSearch } from '@/app/publicDatasetNavigation';
import { filterDatasetsBySearch, getDatatypeOptions, getPageWindow } from './PublicDatasetsAggregatePage.helpers';

const PAGE_SIZES = [10, 20, 50, 100];

function DatasetResults({
    datasets,
    keywordsByKey,
    isFetching,
    showSkeleton,
    scopeUnavailable,
    scopePartial,
    hasActiveFilters,
    onFiltersClear,
}: {
    datasets: PublicDataset[];
    keywordsByKey: Map<string, string[]>;
    isFetching: boolean;
    showSkeleton: boolean;
    scopeUnavailable: boolean;
    scopePartial: boolean;
    hasActiveFilters: boolean;
    onFiltersClear: () => void;
}) {
    if (showSkeleton) {
        return (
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
        );
    }
    if (datasets.length > 0) {
        return (
            <Box
                aria-label="Dataset results"
                aria-busy={isFetching}
                sx={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity 0.15s ease' }}
            >
                <PageSectionList>
                    {datasets.map((dataset) => (
                        <PublicDatasetListItem
                            key={dataset.key}
                            dataset={dataset}
                            keywords={keywordsByKey.get(dataset.key)}
                        />
                    ))}
                </PageSectionList>
            </Box>
        );
    }
    if (scopeUnavailable) return null;

    let emptyMessage = 'No datasets are available from the loaded sources.';
    if (scopePartial) emptyMessage = 'No matches in available sources.';
    else if (hasActiveFilters) emptyMessage = 'No datasets found. Try a broader search or remove a filter.';
    return (
        <Alert
            severity="info"
            action={
                hasActiveFilters ? (
                    <Button color="inherit" size="small" onClick={onFiltersClear}>
                        Clear filters
                    </Button>
                ) : undefined
            }
        >
            {emptyMessage}
        </Alert>
    );
}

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
    const availableDatatypes = useMemo(() => getDatatypeOptions(data, datatypeFilter), [data, datatypeFilter]);
    const matchingDatasets = useMemo(
        () => filterDatasetsBySearch(data, searchTerm, datatypeFilter),
        [data, searchTerm, datatypeFilter]
    );
    const filteredDatasets = useMemo(
        () => matchingDatasets.filter((dataset) => sourceFilter === 'all' || dataset.source === sourceFilter),
        [matchingDatasets, sourceFilter]
    );
    const totalItems = filteredDatasets.length;
    const { totalPages, currentPage, startIndex } = getPageWindow(totalItems, itemsPerPage, requestedPage);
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
                    <PublicDatasetsAggregateAlerts
                        isError={isError}
                        hasPartialError={hasPartialError}
                        isFetching={isFetching}
                        failedSources={failedSources}
                        datatypeFailures={datatypeFailures}
                        onRetry={() => void retryFailedSources()}
                    />
                ) : undefined
            }
        >
            <Box ref={resultsRef} sx={{ scrollMarginTop: 24 }}>
                <PublicDatasetsResultsHeader
                    isLoading={isFetching || scopeLoading}
                    totalItems={totalItems}
                    totalPages={totalPages}
                    currentPage={currentPage}
                    startIndex={startIndex}
                    itemsPerPage={itemsPerPage}
                    scopeFailed={scopeFailed}
                    scopePartial={scopePartial}
                    onPageChange={changePage}
                />
                <DatasetResults
                    datasets={paginatedDatasets}
                    keywordsByKey={keywordsByKey}
                    isFetching={isFetching}
                    showSkeleton={showSkeleton}
                    scopeUnavailable={scopeLoading || scopeFailed}
                    scopePartial={scopePartial}
                    hasActiveFilters={hasActiveFilters}
                    onFiltersClear={clearFilters}
                />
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
