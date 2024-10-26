import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import Sidebar from '@/components/Sidebar/Sidebar';
import useGetDataladCollectionByCollectionId from '@/hooks/useGetDataladCollectionByCollectionId';
import useGetDataladCollectionVersions from '@/hooks/useGetDataladCollectionVersions';
import { Box, Button, Heading, Icon, Select, Skeleton, Tab, TabList, Tabs, Text } from '@chakra-ui/react';
import { ChangeEvent, useMemo, useState } from 'react';
import { Link, matchPath, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import CollectionsPageCopyButton from './components/CollectionsPageCopyButton';
import { CopyIcon } from 'lucide-react';

function CollectionPage() {
    const { collectionId } = useParams<{ collectionId: string }>();
    const { data: currentVersion, isLoading: getCollectionIsLoading } =
        useGetDataladCollectionByCollectionId(collectionId);
    const { data: collectionVersions } = useGetDataladCollectionVersions(currentVersion?.path);
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [importModalIsOpen, setImportModalIsOpen] = useState(false);

    const displayVersions = useMemo(() => {
        if (!collectionVersions || !currentVersion) return [];
        const latestVersion = collectionVersions[collectionVersions.length - 1];
        if (!latestVersion?.version) {
            // if no version, assume it is the default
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

    const handleImportModalClose = (ok: boolean | undefined) => {
        if (!ok) {
            setImportModalIsOpen(false);
            return;
        }
    };

    const handleChangeVersion = (event: ChangeEvent<HTMLSelectElement>) => {
        if (pathname.includes('info')) {
            navigate(`/collections/${event.target.value}/info`);
        } else {
            navigate(`/collections/${event.target.value}/data`);
        }
    };

    const currentIndex = useMemo(() => {
        if (matchPath('/collectinos/:collectionId', pathname)) return 0;
        if (matchPath('/collections/:collectionId/info', pathname)) return 0;
        if (matchPath('/collections/:collectionId/data', pathname)) return 1;
        return -1;
    }, [pathname]);

    if (getCollectionIsLoading)
        return (
            <Box display="flex">
                <Sidebar />
                <Box py="4" margin={AppRoutesStyles.margin} w="100%">
                    <Skeleton h="80px" w="100%" />
                </Box>
            </Box>
        );

    return (
        <Box display="flex">
            <Sidebar />
            <Box pt="4" margin={AppRoutesStyles.margin} w="100%" sx={{ marginBottom: '4rem !important' }}>
                <Breadcrumbs
                    mb="2"
                    breadcrumbItems={[
                        { name: 'Collections', path: '/collections' },
                        { name: currentVersion?.dataset_description?.Name || '' },
                    ]}
                />
                <Box display="flex" justifyContent="space-between">
                    <Box display="flex" flexDirection="column">
                        <Heading size="md" color="primary">
                            {currentVersion?.dataset_description?.Name || ''}
                        </Heading>
                        <Text color="muted" mt="1">
                            {authors}
                        </Text>
                    </Box>
                    <Box ml="4">
                        <Box display="flex">
                            <Box display="flex" alignItems="center">
                                <Text mr="4">Version:</Text>
                                <Select mr="2" minW="155px" onChange={handleChangeVersion} value={currentVersion?._id}>
                                    {(displayVersions || []).map(({ _id, version }) => (
                                        <option key={_id} value={_id}>
                                            {version}
                                        </option>
                                    ))}
                                </Select>
                            </Box>
                            <CollectionsPageCopyButton />
                        </Box>
                    </Box>
                </Box>

                <Tabs variant="enclosed" mt="4" mb="4" index={currentIndex}>
                    <TabList>
                        <Tab as={Link} to={`/collections/${collectionId}/info`} minW="120px" fontSize="lg">
                            General
                        </Tab>
                        <Tab as={Link} to={`/collections/${collectionId}/data`} minW="120px" fontSize="lg">
                            Data
                        </Tab>
                    </TabList>
                </Tabs>

                <Outlet />
            </Box>
        </Box>
    );
}

export default CollectionPage;
