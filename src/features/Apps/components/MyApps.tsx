import Page from '@/components/Layout/Page';
import PageSection from '@/components/Layout/PageSection';
import { useAuth } from '@/contexts/AuthContext';
import { sortAppsByName } from '@/features/Apps/AppsPage.helpers';
import { appQueries } from '@/hooks/appQueries';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useAppsFilter from '../hooks/useAppsFilter';
import AppsListFilters from './AppsListFilters';
import AppsPageListView from './AppsPageListView';
import AppsPageSkeleton from './AppsPageSkeleton';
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
    const filteredCount = filteredApps.length;
    const totalCount = myApps.length;
    const appCountLabel =
        filteredCount === totalCount
            ? `${filteredCount} app${filteredCount === 1 ? '' : 's'}`
            : `Showing ${filteredCount} of ${totalCount} apps`;

    return (
        <Page
            title="My Apps"
            description="Apps you maintain. Apps process data, taking in specific datatypes as input and producing resulting datatypes."
            action={
                <Button
                    onClick={handleNewAppClick}
                    variant="contained"
                    size="medium"
                    disableElevation
                    startIcon={<Plus size={16} />}
                >
                    App
                </Button>
            }
        >
            {isError && (
                <Alert severity="error">
                    There was an error loading apps. Please refresh the page or try again later.
                </Alert>
            )}

            {!isError && hasNoApps && <Typography color="warning">You do not maintain any apps yet.</Typography>}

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

            <NewAppModal isOpen={isNewAppModalOpen} onClose={() => setIsNewAppModalOpen(false)} />
        </Page>
    );
}

export default MyApps;
