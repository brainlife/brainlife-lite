import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import { bossDBQueries } from '@/hooks/bossDBQueries';
import { Alert, Box, Skeleton, Tab, Tabs, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useState, SyntheticEvent } from 'react';
import { useParams } from 'react-router-dom';
import BossDBOverview from './BossDBOverview';

function BossDBDetailPage() {
    const { id } = useParams<{ id: string }>();
    const { data: rawData, isLoading, isError } = useQuery(bossDBQueries.detail(id!));

    const data = Array.isArray(rawData) ? rawData[0] : rawData;
    const [selectedTab, setSelectedTab] = useState(0);

    const handleSelectTab = (_event: SyntheticEvent, value: number) => {
        setSelectedTab(value);
    };

    if (isError || !id) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Typography color="error" variant="body2">
                    There was an error loading this collection. Please go back and try again.
                </Typography>
            </Box>
        );
    }

    if (isLoading || !data) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Skeleton height={24} width={240} sx={{ mb: 2 }} />
                <Skeleton height={36} width={180} sx={{ mb: 3 }} />
                <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 1 }} />
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
            <Breadcrumbs
                breadcrumbs={[
                    { name: 'BossDB', path: '/public-datasets/bossdb' },
                    { name: data.name || `Collection ${data.id}` },
                ]}
                accent="datatypes"
            />
            <Box sx={{ borderBottom: '1px solid #ccc', display: 'flex' }}>
                <Tabs value={selectedTab} onChange={handleSelectTab}>
                    <Tab sx={{ color: 'primary.main' }} label="1. Overview" />
                    <Tab sx={{ color: 'primary.main' }} label="2. Data / S3 Browser" />
                </Tabs>
            </Box>
            {selectedTab === 0 ? (
                <BossDBOverview collection={data} />
            ) : (
                <Box sx={{ pt: 4, pb: 6 }}>
                    <Alert severity="info">
                        File exploration for BossDB collection {data.name} ({data.id}) is accessible via the BossDB S3 Browser.
                    </Alert>
                </Box>
            )}
        </Box>
    );
}

export default BossDBDetailPage;
