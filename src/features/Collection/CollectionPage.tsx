import { usePublicDatasetBreadcrumb } from '@/features/PublicDatasetsAggregate/publicDatasetNavigation';
import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import useGetDataladCollectionById from '@/hooks/useGetDataladCollectionById';
import useGetDataladCollectionVersions from '@/hooks/useGetDataladCollectionVersions';
import { Box, FormControl, MenuItem, Select, SelectChangeEvent, Skeleton, Tab, Tabs, Typography } from '@mui/material';
import { useMemo } from 'react';
import { Link, matchPath, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import CollectionsPageCopyButton from './components/CollectionsPageCopyButton';

function CollectionPage() {
    const publicDatasetBreadcrumb = usePublicDatasetBreadcrumb();
    const { collectionId } = useParams<{ collectionId: string }>();
    const { data: currentVersion, isLoading: getCollectionIsLoading } = useGetDataladCollectionById(collectionId);
    const { data: collectionVersions } = useGetDataladCollectionVersions(currentVersion?.path);
    const { pathname } = useLocation();
    const navigate = useNavigate();

    const displayVersions = useMemo(() => {
        if (!collectionVersions || !currentVersion) return [];
        const latestVersion = collectionVersions[collectionVersions.length - 1];
        if (!latestVersion?.version) {
            return [
                {
                    _id: currentVersion?._id,
                    version: 'Default',
                },
            ];
        }
        return [...collectionVersions];
    }, [collectionVersions, currentVersion]);

    const authors = (currentVersion?.dataset_description?.Authors || []).reduce((acc, curr, index) => {
        if (index === 0) return curr;
        return `${acc}, ${curr}`;
    }, '');

    const handleChangeVersion = (event: SelectChangeEvent<string>) => {
        if (pathname.includes('info')) {
            navigate(`/public-datasets/library/${event.target.value}/info`);
        } else {
            navigate(`/public-datasets/library/${event.target.value}/data`);
        }
    };

    const currentIndex = useMemo(() => {
        if (matchPath('/public-datasets/library/:collectionId', pathname)) return 0;
        if (matchPath('/public-datasets/library/:collectionId/info', pathname)) return 0;
        if (matchPath('/public-datasets/library/:collectionId/data', pathname)) return 1;
        return 0;
    }, [pathname]);

    if (getCollectionIsLoading) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Skeleton height={80} width="100%" />
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 8 }}>
            <Breadcrumbs
                breadcrumbs={[
                    publicDatasetBreadcrumb,
                    { name: currentVersion?.dataset_description?.Name || '' },
                ]}
                accent="datatypes"
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2, mt: 1 }}>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography variant="h5" fontWeight="bold" color="primary.main">
                        {currentVersion?.dataset_description?.Name || ''}
                    </Typography>
                    {authors && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                            {authors}
                        </Typography>
                    )}
                </Box>
                <Box sx={{ ml: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                            Version:
                        </Typography>
                        <FormControl size="small">
                            <Select
                                value={currentVersion?._id || ''}
                                onChange={handleChangeVersion}
                                sx={{ minWidth: 155, height: 36 }}
                            >
                                {(displayVersions || []).map(({ _id, version }) => (
                                    <MenuItem key={_id} value={_id}>
                                        {version}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>
                    <CollectionsPageCopyButton />
                </Box>
            </Box>

            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                <Tabs value={currentIndex}>
                    <Tab
                        component={Link}
                        to={`/public-datasets/library/${collectionId}/info`}
                        label="General"
                        sx={{ minWidth: 120, fontWeight: 'bold' }}
                    />
                    <Tab
                        component={Link}
                        to={`/public-datasets/library/${collectionId}/data`}
                        label="Data"
                        sx={{ minWidth: 120, fontWeight: 'bold' }}
                    />
                </Tabs>
            </Box>

            <Outlet />
        </Box>
    );
}

export default CollectionPage;
