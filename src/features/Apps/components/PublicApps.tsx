import CatalogLayout from '@/ui/Layout/CatalogLayout';
import { formatResultCount } from '@/ui/Layout/formatResultCount';
import { sortAppsByName } from '@/domains/app/App.helpers';
import { appQueries } from '@/domains/app/appQueries';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { Alert } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import useAppsFilter from '@/domains/app/useAppsFilter';
import AppsListFilters from '@/composites/AppsPicker/AppsListFilters';
import AppsPageListView from '@/composites/AppsPicker/AppsPageListView';
import AppsPageSkeleton from '@/domains/app/AppsPageSkeleton';
import PopularApps from '@/domains/app/PopularApps';

function PublicApps() {
    const { data, isLoading, isError } = useQuery(appQueries.list());
    const publicApps = useMemo(() => sortAppsByName(data ?? []), [data]);
    const { data: datatypes, isLoading: isLoadingDatatypes } = useQuery(datatypeQueries.list());
    const { filters, setFilters, clearFilters, filterOptions, filteredApps, appsByType, filtersActive } = useAppsFilter(
        publicApps,
        datatypes ?? []
    );
    const hasNoApps = !isLoading && publicApps.length === 0;

    return (
        <CatalogLayout
            title="Apps"
            description="Apps process data, taking in specific datatypes as input and producing resulting datatypes."
            error={isError ? 'There was an error loading apps. Please refresh the page or try again later.' : undefined}
            empty={!isError && hasNoApps ? 'No apps are available yet.' : undefined}
            filters={
                <AppsListFilters
                    filters={filters}
                    filterOptions={filterOptions}
                    isLoadingDatatypes={isLoadingDatatypes}
                    onFiltersChange={setFilters}
                    onClearFilters={clearFilters}
                />
            }
            extras={!filtersActive ? <PopularApps /> : null}
            countLabel={formatResultCount(filteredApps.length, publicApps.length, 'app')}
        >
            {isLoading && <AppsPageSkeleton />}
            {!isLoading && filteredApps.length === 0 && (
                <Alert severity="info">No apps match your search or filters.</Alert>
            )}
            {!isLoading && appsByType.length > 0 && <AppsPageListView groups={appsByType} />}
        </CatalogLayout>
    );
}

export default PublicApps;
