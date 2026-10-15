import { usePublicDatasetBreadcrumb } from '@/features/PublicDatasetsAggregate/publicDatasetNavigation';
import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import {
    CollectionNavigationProvider,
    useCollectionNavigation,
} from '@/features/Collections/contexts/CollectionNavigationContext';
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
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Typography color="error" variant="body2">
                    There was an error loading this collection. Please go back and try again.
                </Typography>
            </Box>
        );
    }

    if (isLoading) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Skeleton height={24} width={240} sx={{ mb: 2 }} />
                <Skeleton height={36} width={180} sx={{ mb: 3 }} />
                <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 1 }} />
            </Box>
        );
    }

    if (!collection) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Alert severity="info">This collection could not be found.</Alert>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
            <Breadcrumbs
                breadcrumbs={[
                    publicDatasetBreadcrumb,
                    { name: collection.dataset_description?.Name || collection.path || 'Collection' },
                ]}
                accent="datatypes"
            />
            <Box sx={{ borderBottom: '1px solid #ccc', display: 'flex' }}>
                <Tabs value={selectedTab} onChange={handleSelectTab}>
                    <Tab sx={{ color: 'primary.main' }} label="1. Overview" />
                    <Tab sx={{ color: 'primary.main' }} label="2. Data" />
                </Tabs>
            </Box>
            <Outlet />
        </Box>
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
