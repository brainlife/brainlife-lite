import Page from '@/components/Layout/Page';
import PageSection from '@/components/Layout/PageSection';
import { sortAppsByName } from '@/features/Apps/AppsPage.helpers';
import { appQueries } from '@/hooks/appQueries';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { Alert, Box, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import useAppsFilter from '../hooks/useAppsFilter';
import AppsListFilters from './AppsListFilters';
import AppsPageListView from './AppsPageListView';
import AppsPageSkeleton from './AppsPageSkeleton';
import PopularApps from './PopularApps';

function PublicApps() {
    const { data, isLoading, isError } = useQuery(appQueries.list());
    const publicApps = useMemo(() => sortAppsByName(data ?? []), [data]);
    const { data: datatypes, isLoading: isLoadingDatatypes } = useQuery(datatypeQueries.list());
    const { filters, setFilters, clearFilters, filterOptions, filteredApps, appsByType, filtersActive } = useAppsFilter(
        publicApps,
        datatypes ?? []
    );
    const hasNoApps = !isLoading && publicApps.length === 0;
    const filteredCount = filteredApps.length;
    const totalCount = publicApps.length;
    const appCountLabel =
        filteredCount === totalCount
            ? `${filteredCount} app${filteredCount === 1 ? '' : 's'}`
            : `Showing ${filteredCount} of ${totalCount} apps`;

    return (
        <Page
            title="Apps"
            description="Apps process data, taking in specific datatypes as input and producing resulting datatypes."
        >
            {isError && (
                <Alert severity="error">
                    There was an error loading apps. Please refresh the page or try again later.
                </Alert>
            )}

            {!isError && hasNoApps && <Typography color="warning">No apps are available yet.</Typography>}

            {!isError && !hasNoApps && (
                <Stack spacing={2}>
                    <PageSection>
                        <AppsListFilters
                            filters={filters}
                            filterOptions={filterOptions}
                            isLoadingDatatypes={isLoadingDatatypes}
                            onFiltersChange={setFilters}
                            onClearFilters={clearFilters}
                        />
                    </PageSection>

                    {!filtersActive && <PopularApps />}

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                            {appCountLabel}
                        </Typography>
                    </Box>

                    {isLoading && <AppsPageSkeleton />}

                    {!isLoading && filteredApps.length === 0 && (
                        <Alert severity="info">No apps match your search or filters.</Alert>
                    )}

                    {!isLoading && appsByType.length > 0 && <AppsPageListView groups={appsByType} />}
                </Stack>
            )}
        </Page>
    );
}

export default PublicApps;
