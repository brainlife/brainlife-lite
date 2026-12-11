import CatalogLayout from '@/components/Layout/CatalogLayout';
import { formatResultCount } from '@/components/Layout/formatResultCount';
import { sortAppsByName } from '@/features/Apps/AppsPage.helpers';
import { appQueries } from '@/domains/app/appQueries';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { Alert } from '@mui/material';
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
