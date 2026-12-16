import CatalogLayout from '@/ui/Layout/CatalogLayout';
import { formatResultCount } from '@/ui/Layout/formatResultCount';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { IApp } from '@/domains/app/App.model';
import { Alert, Box, Checkbox, FormControlLabel, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import useAllApps from '@/domains/app/useAllApps';
import useAppsFilter from '@/domains/app/useAppsFilter';
import AppsListFilters from './AppsListFilters';
import AppsPageListView from './AppsPageListView';
import AppsPageSkeleton from '@/domains/app/AppsPageSkeleton';
import PopularApps from '@/domains/app/PopularApps';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

function AppsPicker({
    userId,
    selectedAppId,
    disabledAppIds,
    onSelectApp,
}: {
    userId: string | undefined;
    selectedAppId?: string;
    disabledAppIds?: Set<string>;
    onSelectApp: (app: IApp) => void;
}) {
    const [scrollElement, setScrollElement] = useState<HTMLElement | null>(null);
    const [onlyMyApps, setOnlyMyApps] = useState(false);
    const [onlyCompatibleApps, setOnlyCompatibleApps] = useState(true);
    const { apps, myAppIds, isLoading, isError } = useAllApps(userId);
    const { data: datatypes, isLoading: isLoadingDatatypes } = useQuery(datatypeQueries.list());

    const visibleApps = useMemo(
        () =>
            apps.filter(
                (app) =>
                    (!onlyMyApps || myAppIds.has(app._id)) && (!onlyCompatibleApps || !disabledAppIds?.has(app._id))
            ),
        [apps, myAppIds, disabledAppIds, onlyMyApps, onlyCompatibleApps]
    );
    const { filters, setFilters, clearFilters, filterOptions, filteredApps, appsByType, filtersActive } = useAppsFilter(
        visibleApps,
        datatypes ?? []
    );

    return (
        <Box ref={setScrollElement} sx={{ ...sleekScrollbarSx, flex: 1, minHeight: 0, overflowY: 'auto' }}>
            <CatalogLayout
                error={
                    isError ? 'There was an error loading apps. Please refresh the page or try again later.' : undefined
                }
                empty={!isError && !isLoading && apps.length === 0 ? 'No apps are available yet.' : undefined}
                filters={
                    <AppsListFilters
                        filters={filters}
                        filterOptions={filterOptions}
                        isLoadingDatatypes={isLoadingDatatypes}
                        onFiltersChange={setFilters}
                        onClearFilters={clearFilters}
                        extraCheckboxControls={
                            <>
                                {myAppIds.size > 0 && (
                                    <FormControlLabel
                                        sx={{ m: 0 }}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={onlyMyApps}
                                                onChange={(event) => setOnlyMyApps(event.target.checked)}
                                            />
                                        }
                                        label={<Typography variant="body2">Only my apps</Typography>}
                                    />
                                )}
                                {disabledAppIds && (
                                    <FormControlLabel
                                        sx={{ m: 0 }}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={onlyCompatibleApps}
                                                onChange={(event) => setOnlyCompatibleApps(event.target.checked)}
                                            />
                                        }
                                        label={<Typography variant="body2">Only show compatible apps</Typography>}
                                    />
                                )}
                            </>
                        }
                    />
                }
                extras={
                    !filtersActive && !onlyMyApps ? (
                        <PopularApps
                            selectedAppId={selectedAppId}
                            disabledAppIds={disabledAppIds}
                            onSelectApp={onSelectApp}
                        />
                    ) : null
                }
                countLabel={formatResultCount(filteredApps.length, visibleApps.length, 'app')}
            >
                {isLoading && <AppsPageSkeleton />}
                {!isLoading && filteredApps.length === 0 && (
                    <Alert severity="info">No apps match your search or filters.</Alert>
                )}
                {!isLoading && scrollElement && appsByType.length > 0 && (
                    <AppsPageListView
                        groups={appsByType}
                        scrollElement={scrollElement}
                        selectedAppId={selectedAppId}
                        disabledAppIds={disabledAppIds}
                        myAppIds={myAppIds}
                        onSelectApp={onSelectApp}
                    />
                )}
            </CatalogLayout>
        </Box>
    );
}

export default AppsPicker;
