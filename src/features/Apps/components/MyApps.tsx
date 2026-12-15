import CatalogLayout from '@/ui/Layout/CatalogLayout';
import { formatResultCount } from '@/ui/Layout/formatResultCount';
import { useAuth } from '@/app/AuthContext';
import { sortAppsByName } from '@/domains/app/App.helpers';
import { appQueries } from '@/domains/app/appQueries';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { Alert, Button } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useAppsFilter from '@/domains/app/useAppsFilter';
import AppsListFilters from '@/composites/AppsPicker/AppsListFilters';
import AppsPageListView from '@/composites/AppsPicker/AppsPageListView';
import AppsPageSkeleton from '@/domains/app/AppsPageSkeleton';
import NewAppModal from './NewAppModal';

function MyApps() {
    const { auth } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const [searchParams, setSearchParams] = useSearchParams();
    const userId = auth.payload.sub?.toString() ?? undefined;
    const { data, isLoading, isError } = useQuery(appQueries.byUserId(userId));
    const [isNewAppModalOpen, setIsNewAppModalOpen] = useState(false);

    const handleNewAppClick = useCallback(() => {
        if (!auth.payload.sub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to create an app' });
            return;
        }
        setIsNewAppModalOpen(true);
    }, [auth.payload.sub, enqueueSnackbar]);

    useEffect(() => {
        if (searchParams.get('new') !== 'true') return;

        if (!auth.payload.sub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to create an app' });
        } else {
            setIsNewAppModalOpen(true);
        }

        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                next.delete('new');
                return next;
            },
            { replace: true }
        );
    }, [auth.payload.sub, enqueueSnackbar, searchParams, setSearchParams]);

    const myApps = useMemo(() => sortAppsByName(data?.apps ?? []), [data?.apps]);
    const { data: datatypes, isLoading: isLoadingDatatypes } = useQuery(datatypeQueries.list());
    const { filters, setFilters, clearFilters, filterOptions, filteredApps, appsByType } = useAppsFilter(
        myApps,
        datatypes ?? []
    );
    const hasNoApps = !isLoading && myApps.length === 0;

    return (
        <>
            <CatalogLayout
                title="My Apps"
                description="Apps you maintain. Apps process data, taking in specific datatypes as input and producing resulting datatypes."
                action={
                    <Button
                        onClick={handleNewAppClick}
                        variant="contained"
                        size="medium"
                        startIcon={<Plus size={16} />}
                    >
                        App
                    </Button>
                }
                error={
                    isError ? 'There was an error loading apps. Please refresh the page or try again later.' : undefined
                }
                empty={!isError && hasNoApps ? 'You do not maintain any apps yet.' : undefined}
                filters={
                    <AppsListFilters
                        filters={filters}
                        filterOptions={filterOptions}
                        isLoadingDatatypes={isLoadingDatatypes}
                        onFiltersChange={setFilters}
                        onClearFilters={clearFilters}
                    />
                }
                countLabel={formatResultCount(filteredApps.length, myApps.length, 'app')}
            >
                {isLoading && <AppsPageSkeleton />}
                {!isLoading && filteredApps.length === 0 && (
                    <Alert severity="info">No apps match your search or filters.</Alert>
                )}
                {!isLoading && appsByType.length > 0 && <AppsPageListView groups={appsByType} />}
            </CatalogLayout>
            <NewAppModal isOpen={isNewAppModalOpen} onClose={() => setIsNewAppModalOpen(false)} />
        </>
    );
}

export default MyApps;
