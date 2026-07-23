import AppRoutesStyles from '@/AppRoutes.styles';
import InputDebounced from '@/components/InputDebounced';
import { Alert, Box, InputAdornment, Stack, Typography } from '@mui/material';
import { Search } from 'lucide-react';
import ResearchPublicationFilters from './components/ResearchPublicationFilters';
import ResearchPublicationListItem from './components/ResearchPublicationListItem';
import ResearchPublicationsSkeleton from './components/ResearchPublicationsSkeleton';
import useSearchPublications from './hooks/useSearchPublications';

function ResearchPage() {
    const {
        setFilters,
        clearFilters,
        filters,
        filterOptions,
        filteredPublications,
        publications,
        totalCount,
        isLoading,
        isError,
        isLoadingAuthors,
        isLoadingDatatypes,
        isLoadingApps,
        projectsMap,
        usersMap,
        appsMap,
    } = useSearchPublications();

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 6 }}>
            <Stack sx={{ mb: 4 }}>
                <Typography variant="h5" color="primary.main" fontWeight={700}>
                    Research
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    Browse publications from Brainlife projects — datasets, analyses, and reproducible workflows shared
                    with the community.
                </Typography>
            </Stack>

            {isError && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    There was an error loading publications. Please refresh the page or try again later.
                </Alert>
            )}

            {!isError && (
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 3,
                        flexDirection: { xs: 'column', md: 'row' },
                        minWidth: 0,
                        width: '100%',
                    }}
                >
                    <Box
                        sx={{
                            width: { xs: '100%', md: 320 },
                            flexShrink: 0,
                            position: { md: 'sticky' },
                            top: { md: 16 },
                            alignSelf: { md: 'flex-start' },
                        }}
                    >
                        <ResearchPublicationFilters
                            filters={filters}
                            filterOptions={filterOptions}
                            isLoadingAuthors={isLoadingAuthors}
                            isLoadingDatatypes={isLoadingDatatypes}
                            isLoadingApps={isLoadingApps}
                            filteredCount={filteredPublications.length}
                            totalCount={totalCount}
                            onFiltersChange={setFilters}
                            onClearFilters={clearFilters}
                        />
                    </Box>

                    <Box sx={{ flex: 1, minWidth: 0, maxWidth: '100%' }}>
                        <InputDebounced
                            fullWidth
                            debounceMs={250}
                            value={filters.titleSearch}
                            onDebouncedChange={(titleSearch) => setFilters({ ...filters, titleSearch })}
                            placeholder="Search by title or description..."
                            sx={{ mb: 3 }}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search size={18} />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />

                        {isLoading && <ResearchPublicationsSkeleton />}

                        {!isLoading && filteredPublications.length === 0 && (
                            <Alert severity="info">
                                {publications.length === 0
                                    ? 'No publications are available yet.'
                                    : 'No publications match your search. Try adjusting your filters.'}
                            </Alert>
                        )}

                        {!isLoading && filteredPublications.length > 0 && (
                            <Stack spacing={4}>
                                {filteredPublications.map((publication) => (
                                    <ResearchPublicationListItem
                                        key={publication._id}
                                        publication={publication}
                                        projectsMap={projectsMap}
                                        usersMap={usersMap}
                                        appsMap={appsMap}
                                        isLoadingAuthors={isLoadingAuthors}
                                    />
                                ))}
                            </Stack>
                        )}
                    </Box>
                </Box>
            )}
        </Box>
    );
}

export default ResearchPage;
