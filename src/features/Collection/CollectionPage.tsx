import Breadcrumbs from '@/components/Breadcrumbs';
import Page from '@/components/Layout/Page';
import { CollectionNavigationProvider } from '@/features/Collections/contexts/CollectionNavigationContext';
import { useCollectionNavigation } from '@/features/Collections/contexts/useCollectionNavigation';
import { usePublicDatasetBreadcrumb } from '@/features/PublicDatasetsAggregate/publicDatasetNavigation';
import useGetDataladCollectionById from '@/hooks/useGetDataladCollectionById';
import { Alert, Box, Skeleton, Tab, Tabs, Typography } from '@mui/material';
import { SyntheticEvent } from 'react';
import { Outlet } from 'react-router-dom';

function CollectionPageContent() {
    const publicDatasetBreadcrumb = usePublicDatasetBreadcrumb();
    const { collectionId, currentView, goToOverview, goToData } = useCollectionNavigation();
    const { data: collection, isLoading, isError } = useGetDataladCollectionById(collectionId);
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
                    There was an error loading this collection. Please go back and try again.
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

    if (!collection) {
        return (
            <Page>
                <Alert severity="info">This collection could not be found.</Alert>
            </Page>
        );
    }

    return (
        <Page>
            <Breadcrumbs
                breadcrumbs={[
                    publicDatasetBreadcrumb,
                    { name: collection.dataset_description?.Name || collection.path || 'Collection' },
                ]}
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

function CollectionPage() {
    return (
        <CollectionNavigationProvider>
            <CollectionPageContent />
        </CollectionNavigationProvider>
    );
}

export default CollectionPage;
