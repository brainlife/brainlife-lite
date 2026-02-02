import AppRoutesStyles from '@/AppRoutes.styles';
import BreadcrumbsChakra from '@/components/BreadcrumbsChakra';
import { dandiQueries } from '@/hooks/DandiQueries';
import {
    Box,
    Text,
    Skeleton,
    Card,
    CardBody,
    VStack,
    HStack,
    Badge,
    Divider,
    Link as ChakraLink,
    Image,
    Menu,
    MenuButton,
    MenuList,
    MenuItem,
    Button,
    useToast,
    useDisclosure,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { ChevronDownIcon, ExternalLinkIcon, DownloadIcon } from '@chakra-ui/icons';
import { FolderPlus } from 'lucide-react';
import { CreateProjectModal } from '@/components/CreateProjectModal';
import { IProjectDataset } from '@/models/Project.model';
import { useAuth } from '@/contexts/AuthContext';
import dandiLogo from './img/dandi_logo.svg';

function DANDIDetailPage() {
    const { identifier } = useParams<{ identifier: string }>();
    const { data: rawData, isLoading, isError } = useQuery(dandiQueries.detail(identifier!));
    const toast = useToast();
    const { auth } = useAuth();
    const { isOpen: isCreateProjectOpen, onOpen: onCreateProjectOpen, onClose: onCreateProjectClose } = useDisclosure();

    // Ensure we have a single dandiset, not the response object
    const data = rawData && 'results' in rawData ? null : rawData;

    // Fetch version details for DOI if we have published version data
    const publishedVersionData = data?.most_recent_published_version;
    const { data: versionDetails } = useQuery({
        ...dandiQueries.versionDetails(identifier!, publishedVersionData?.version || ''),
        enabled: !!identifier && !!publishedVersionData?.version,
    });

    // Action handlers
    const handleVisualize = () => {
        toast({
            title: 'Visualize Dataset',
            description: `Opening DANDI dataset ${identifier} in Neuroglancer (placeholder)`,
            status: 'info',
            duration: 3000,
            isClosable: true,
        });
        // TODO: Integrate with Neuroglancer
    };

    const handleCreateProject = () => {
        // Check if user is authenticated
        if (!auth.jwt || !auth.payload.sub) {
            toast({
                title: 'Authentication Required',
                description: 'Please log in to create a new project',
                status: 'warning',
                duration: 5000,
                isClosable: true,
            });
            return;
        }

        onCreateProjectOpen();
    };

    const handleDownload = () => {
        toast({
            title: 'Download Dataset',
            description: `Preparing download for DANDI dataset ${identifier} (placeholder)`,
            status: 'info',
            duration: 3000,
            isClosable: true,
        });
        // TODO: Integrate with DANDI Download Client Instructions
    };

    // Create dataset object for project creation
    const displayVersion = data?.most_recent_published_version || data?.draft_version;
    const projectDataset: IProjectDataset = {
        type: 'dandi',
        id: `dandisets/${identifier}/`,
        metadata: {
            name: displayVersion?.name || `Dataset ${identifier}`,
            description: data?.contact_person || '',
            originalId: identifier!,
        },
    };

    if (isError || !identifier) {
        return (
            <Box display="flex">
                <Box margin={AppRoutesStyles.margin} w="100%">
                    <BreadcrumbsChakra
                        mt="4"
                        breadcrumbItems={[{ name: 'DANDI Archive', path: '/dandi' }, { name: 'Dataset Details' }]}
                    />
                    <Text color="error">
                        There was an error loading the DANDI dataset details. Please go back and try again.
                    </Text>
                </Box>
            </Box>
        );
    }

    if (isLoading || !data) {
        return (
            <Box
                display="flex"
                margin={{
                    base: '0 2rem',
                    md: '0 4rem',
                    lg: '0 5rem',
                    xl: '0 6rem',
                }}
            >
                <Box w="100%">
                    <BreadcrumbsChakra
                        mt="4"
                        breadcrumbItems={[{ name: 'DANDI Archive', path: '/dandi' }, { name: 'Loading...' }]}
                    />
                    <Box w="100%" mt="6">
                        <VStack spacing="4" align="start">
                            <Skeleton height="40px" width="400px" />
                            <Skeleton height="100px" width="100%" />
                            <Skeleton height="200px" width="100%" />
                        </VStack>
                    </Box>
                </Box>
            </Box>
        );
    }

    const publishedVersion = publishedVersionData;

    return (
        <Box
            display="flex"
            margin={{
                base: '0 2rem',
                md: '0 4rem',
                lg: '0 5rem',
                xl: '0 6rem',
            }}
        >
            <Box w="100%">
                <BreadcrumbsChakra
                    mt="4"
                    breadcrumbItems={[
                        { name: 'DANDI Archive', path: '/dandi' },
                        { name: `Dataset ${data.identifier}` },
                    ]}
                />

                <Box mt="6">
                    <Card>
                        <CardBody>
                            <HStack spacing="6" align="start">
                                {/* Dataset Avatar */}
                                <Box
                                    mr="4"
                                    display="flex"
                                    justifyContent="center"
                                    alignItems="center"
                                    minH="100px"
                                    minW="100px"
                                >
                                    <Image src={dandiLogo} alt="DANDI Logo" boxSize="80px" />
                                </Box>

                                {/* Main Content Section */}
                                <VStack align="start" spacing="3" flex="1">
                                    <Text fontSize="2xl" fontWeight="bold">
                                        DANDI Dataset {data.identifier}
                                    </Text>

                                    <HStack spacing="2" flexWrap="wrap">
                                        <Badge
                                            colorScheme={data.embargo_status === 'OPEN' ? 'green' : 'orange'}
                                            size="lg"
                                        >
                                            {data.embargo_status === 'OPEN' ? 'Open Access' : data.embargo_status}
                                        </Badge>

                                        {publishedVersion && (
                                            <Badge colorScheme="blue" size="lg">
                                                Published: v{publishedVersion.version}
                                            </Badge>
                                        )}

                                        {data.draft_version && (
                                            <Badge colorScheme="orange" size="lg">
                                                Draft Available
                                            </Badge>
                                        )}

                                        {data.star_count > 0 && (
                                            <Badge colorScheme="yellow" size="lg">
                                                ⭐ {data.star_count} stars
                                            </Badge>
                                        )}
                                    </HStack>

                                    <VStack align="start" spacing="1">
                                        <Text color="gray.600">
                                            Created: {new Date(data.created).toLocaleDateString()}
                                        </Text>
                                        <Text color="gray.600">
                                            Modified: {new Date(data.modified).toLocaleDateString()}
                                        </Text>
                                        {data.contact_person && (
                                            <Text color="gray.600">Contact: {data.contact_person}</Text>
                                        )}
                                    </VStack>

                                    {/* Actions Menu */}
                                    <Box mt="4">
                                        <Menu>
                                            <MenuButton
                                                as={Button}
                                                rightIcon={<ChevronDownIcon />}
                                                variant="outline"
                                                size="md"
                                                colorScheme="blue"
                                            >
                                                Actions
                                            </MenuButton>
                                            <MenuList>
                                                <MenuItem icon={<ExternalLinkIcon />} onClick={handleVisualize}>
                                                    Visualize in Neuroglancer
                                                </MenuItem>
                                                <MenuItem icon={<FolderPlus size={16} />} onClick={handleCreateProject}>
                                                    Create Project w/ Dataset
                                                </MenuItem>
                                                <MenuItem icon={<DownloadIcon />} onClick={handleDownload}>
                                                    Download Dataset
                                                </MenuItem>
                                            </MenuList>
                                        </Menu>
                                    </Box>
                                </VStack>
                            </HStack>

                            <Divider my="6" />

                            <VStack align="start" spacing="6">
                                {/* Published Version Details */}
                                {publishedVersion && (
                                    <Box>
                                        <Text fontWeight="bold" mb="3" fontSize="lg">
                                            Published Version (v{publishedVersion.version})
                                        </Text>
                                        <VStack align="start" spacing="2" pl="4">
                                            {publishedVersion.name && (
                                                <Text fontSize="sm">
                                                    <Text as="span" fontWeight="semibold">
                                                        Name:
                                                    </Text>{' '}
                                                    {publishedVersion.name}
                                                </Text>
                                            )}
                                            <Text fontSize="sm">
                                                <Text as="span" fontWeight="semibold">
                                                    Assets:
                                                </Text>{' '}
                                                {publishedVersion.asset_count.toLocaleString()} files
                                            </Text>
                                            <Text fontSize="sm">
                                                <Text as="span" fontWeight="semibold">
                                                    Size:
                                                </Text>{' '}
                                                {(publishedVersion.size / 1024 ** 3).toFixed(2)} GB
                                            </Text>
                                            <Text fontSize="sm">
                                                <Text as="span" fontWeight="semibold">
                                                    Status:
                                                </Text>
                                                <Badge
                                                    ml="2"
                                                    colorScheme={
                                                        publishedVersion.status === 'Published' ? 'green' : 'yellow'
                                                    }
                                                >
                                                    {publishedVersion.status}
                                                </Badge>
                                            </Text>
                                            <Text fontSize="sm">
                                                <Text as="span" fontWeight="semibold">
                                                    Published:
                                                </Text>{' '}
                                                {new Date(publishedVersion.created).toLocaleDateString()}
                                            </Text>
                                        </VStack>
                                    </Box>
                                )}

                                {/* Draft Version Details */}
                                {data.draft_version && (
                                    <Box>
                                        <Text fontWeight="bold" mb="3" fontSize="lg">
                                            Draft Version
                                        </Text>
                                        <VStack align="start" spacing="2" pl="4">
                                            {data?.draft_version?.name && (
                                                <Text fontSize="sm">
                                                    <Text as="span" fontWeight="semibold">
                                                        Name:
                                                    </Text>{' '}
                                                    {data.draft_version.name}
                                                </Text>
                                            )}
                                            <Text fontSize="sm">
                                                <Text as="span" fontWeight="semibold">
                                                    Assets:
                                                </Text>{' '}
                                                {data?.draft_version?.asset_count?.toLocaleString() || 0} files
                                            </Text>
                                            {data?.draft_version?.size && (
                                                <Text fontSize="sm">
                                                    <Text as="span" fontWeight="semibold">
                                                        Size:
                                                    </Text>{' '}
                                                    {(data.draft_version.size / 1024 ** 3).toFixed(2)} GB
                                                </Text>
                                            )}
                                            <Text fontSize="sm">
                                                <Text as="span" fontWeight="semibold">
                                                    Status:
                                                </Text>
                                                <Badge ml="2" colorScheme="orange">
                                                    Draft
                                                </Badge>
                                            </Text>
                                            <Text fontSize="sm">
                                                <Text as="span" fontWeight="semibold">
                                                    Last Modified:
                                                </Text>{' '}
                                                {new Date(data?.draft_version?.modified || '').toLocaleDateString()}
                                            </Text>
                                        </VStack>
                                    </Box>
                                )}

                                {/* External Links */}
                                <Box>
                                    <Text fontWeight="bold" mb="3" fontSize="lg">
                                        Links
                                    </Text>
                                    <VStack align="start" spacing="2" pl="4">
                                        <Text fontSize="sm">
                                            <ChakraLink
                                                href={`https://gui.dandiarchive.org/#/dandiset/${data.identifier}/${publishedVersion?.version || 'draft'}/files?location=`}
                                                color="blue.600"
                                                isExternal
                                                _hover={{ textDecoration: 'underline' }}
                                            >
                                                Browse Files
                                            </ChakraLink>
                                        </Text>
                                        {publishedVersion && (
                                            <Text fontSize="sm">
                                                <ChakraLink
                                                    href={`https://dandiarchive.org/dandiset/${data.identifier}/${publishedVersion.version}`}
                                                    color="blue.600"
                                                    isExternal
                                                    _hover={{ textDecoration: 'underline' }}
                                                >
                                                    View Published Version v{publishedVersion.version}
                                                </ChakraLink>
                                            </Text>
                                        )}
                                        {data.draft_version && (
                                            <Text fontSize="sm">
                                                <ChakraLink
                                                    href={`https://gui.dandiarchive.org/#/dandiset/${data.identifier}/draft/files?location=`}
                                                    color="blue.600"
                                                    isExternal
                                                    _hover={{ textDecoration: 'underline' }}
                                                >
                                                    View Draft Version
                                                </ChakraLink>
                                            </Text>
                                        )}
                                    </VStack>
                                </Box>

                                {/* Dataset Statistics */}
                                <Box>
                                    <Text fontWeight="bold" mb="3" fontSize="lg">
                                        Dataset Statistics
                                    </Text>
                                    <HStack spacing="4" flexWrap="wrap" pl="4">
                                        <Badge colorScheme="purple" size="lg">
                                            ID: {data.identifier}
                                        </Badge>
                                        {versionDetails?.doi && (
                                            <Badge colorScheme="blue" size="lg">
                                                DOI: {versionDetails.doi}
                                            </Badge>
                                        )}
                                        {versionDetails?.license && versionDetails.license.length > 0 && (
                                            <Badge colorScheme="green" size="lg">
                                                License: {versionDetails.license[0].replace('spdx:', '')}
                                            </Badge>
                                        )}
                                        {data.is_starred && (
                                            <Badge colorScheme="yellow" size="lg">
                                                ⭐ Starred
                                            </Badge>
                                        )}
                                        <Badge colorScheme="gray" size="lg">
                                            {data.embargo_status}
                                        </Badge>
                                    </HStack>
                                </Box>
                            </VStack>
                        </CardBody>
                    </Card>
                </Box>
            </Box>

            {/* Create Project Modal */}
            <CreateProjectModal
                isOpen={isCreateProjectOpen}
                onClose={onCreateProjectClose}
                initialDatasets={[projectDataset]}
            />
        </Box>
    );
}

export default DANDIDetailPage;
