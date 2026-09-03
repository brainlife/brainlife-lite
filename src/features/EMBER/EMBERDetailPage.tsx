import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import { emberQueries } from '@/hooks/emberQueries';
import { Alert, Box, Skeleton, Tab, Tabs, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useState, SyntheticEvent } from 'react';
import { useParams } from 'react-router-dom';
import EMBEROverview from './EMBEROverview';

function EMBERDetailPage() {
    const { id } = useParams<{ id: string }>();
    const { data: rawData, isLoading, isError } = useQuery(emberQueries.detail(id));
    const dataset = rawData && 'results' in rawData ? null : rawData;
    const displayName = dataset?.most_recent_published_version?.name || dataset?.draft_version?.name;
    const [selectedTab, setSelectedTab] = useState(0);

    const handleSelectTab = (_event: SyntheticEvent, value: number) => {
        setSelectedTab(value);
    };

    if (isError) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Typography color="error" variant="body2">
                    There was an error loading this dataset. Please go back and try again.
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

    if (!dataset) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Alert severity="info">This EMBER dataset could not be found.</Alert>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
            <Breadcrumbs
                breadcrumbs={[
                    { name: 'EMBER Archive', path: '/public-datasets/ember' },
                    { name: displayName || `Dataset ${dataset.identifier}` },
                ]}
                accent="datatypes"
            />
            <Box sx={{ borderBottom: '1px solid #ccc', display: 'flex' }}>
                <Tabs value={selectedTab} onChange={handleSelectTab}>
                    <Tab sx={{ color: 'primary.main' }} label="1. Overview" />
                    <Tab sx={{ color: 'primary.main' }} label="2. Data" />
                </Tabs>
            </Box>
            {selectedTab === 0 ? (
                <EMBEROverview />
            ) : (
                <Box sx={{ pt: 4, pb: 6 }}>
                    <Alert severity="info">
                        File exploration for EMBER dataset {dataset.identifier} is available on the EMBER Archive website.
                    </Alert>
                </Box>
            )}
        </Box>
    );
}

export default EMBERDetailPage;
