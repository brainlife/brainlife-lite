import Page from '@/components/Layout/Page';
import { usePublicDatasetBreadcrumb } from '@/features/PublicDatasetsAggregate/publicDatasetNavigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import { emberQueries } from '@/hooks/emberQueries';
import { Alert, Box, Skeleton, Tab, Tabs, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { SyntheticEvent } from 'react';
import { Outlet } from 'react-router-dom';
import { EmberNavigationProvider } from './contexts/EmberNavigationContext';
import { useEmberNavigation } from './contexts/useEmberNavigation';

function EmberPageContent() {
    const publicDatasetBreadcrumb = usePublicDatasetBreadcrumb();
    const { identifier, currentView, goToOverview, goToData } = useEmberNavigation();
    const { data: dandiset, isLoading, isError } = useQuery(emberQueries.detail(identifier));
    const displayName = dandiset?.most_recent_published_version?.name || dandiset?.draft_version?.name;
    const selectedTab = currentView === 'data' ? 1 : 0;

    const handleSelectTab = (_event: SyntheticEvent, value: number) => {
        if (value === 1) {
            goToData();
            return;
        }
        goToOverview();
    };

    if (isError) {
        return (
            <Page>
                <Typography color="error" variant="body2">
                    There was an error loading this dataset. Please go back and try again.
                </Typography>
            </Page>
        );
    }

    if (isLoading) {
        return (
            <Page>
                <Skeleton height={24} width={240} sx={{ mb: 2 }} />
                <Skeleton height={36} width={180} sx={{ mb: 3 }} />
                <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 1 }} />
            </Page>
        );
    }

    if (!dandiset) {
        return (
            <Page>
                <Alert severity="info">This EMBER dataset could not be found.</Alert>
            </Page>
        );
    }

    return (
        <Page>
            <Breadcrumbs
                breadcrumbs={[publicDatasetBreadcrumb, { name: displayName || `Dataset ${dandiset.identifier}` }]}
            />
            <Box sx={{ borderBottom: '1px solid #ccc', display: 'flex' }}>
                <Tabs value={selectedTab} onChange={handleSelectTab}>
                    <Tab sx={{ color: 'primary.main' }} label="1. Overview" />
                    <Tab sx={{ color: 'primary.main' }} label="2. Data" />
                </Tabs>
            </Box>
            <Outlet />
        </Page>
    );
}

function EmberPage() {
    return (
        <EmberNavigationProvider>
            <EmberPageContent />
        </EmberNavigationProvider>
    );
}

export default EmberPage;
