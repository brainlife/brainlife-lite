import { useState, useEffect, useCallback, useMemo } from 'react';
import axiosInstance from '@/axios.config';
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
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalCloseButton,
    ModalFooter,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    Input,
    Select,
    Code,
    Alert,
    AlertIcon,
    AlertTitle,
    AlertDescription,
    Tabs,
    TabList,
    TabPanels,
    Tab,
    TabPanel,
    UnorderedList,
    ListItem,
    Checkbox,
    Accordion,
    AccordionItem,
    AccordionButton,
    AccordionPanel,
    AccordionIcon,
    FormControl,
    FormLabel,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useParams, useSearchParams } from 'react-router-dom';
import { ChevronDownIcon, ExternalLinkIcon, DownloadIcon } from '@chakra-ui/icons';
import { FolderPlus } from 'lucide-react';
import { CreateProjectModal } from '@/components/CreateProjectModal';
import { IProjectDataset } from '@/models/Project.model';
import { useAuth } from '@/contexts/AuthContext';
import dandiLogo from './img/dandi_logo.svg';
import { projectQueries } from '@/hooks/projectQueries';
import { IProject } from '@/models/Project.model';

// Helper function to extract file type from path
const getFileTypeFromPath = (path: string): string => {
    const filename = path.split('/').pop() || '';

    // Handle common neuroimaging file types
    if (filename.endsWith('.nii.gz')) return 'nii.gz';
    if (filename.endsWith('.nii')) return 'nii';
    if (filename.endsWith('.zarr')) return 'zarr';
    if (filename.endsWith('.nwb')) return 'nwb';
    if (filename.endsWith('.json')) return 'json';
    if (filename.endsWith('.tsv')) return 'tsv';
    if (filename.endsWith('.bval')) return 'bval';
    if (filename.endsWith('.bvec')) return 'bvec';

    // Extract extension for other types
    const lastDot = filename.lastIndexOf('.');
    if (lastDot > 0) {
        return filename.substring(lastDot + 1);
    }

    return 'unknown';
};

interface VisualizableAsset {
    assetId?: string;
    path: string;
    fileType: string;
    size?: number;
}

function DANDIDetailPage() {
    const { identifier } = useParams<{ identifier: string }>();
    const [searchParams, setSearchParams] = useSearchParams();
    const { data: rawData, isLoading, isError } = useQuery(dandiQueries.detail(identifier!));
    const toast = useToast();
    const { auth } = useAuth();
    const { isOpen: isCreateProjectOpen, onOpen: onCreateProjectOpen, onClose: onCreateProjectClose } = useDisclosure();
    const { isOpen: isVisualizationOpen, onOpen: onVisualizationOpen, onClose: onVisualizationClose } = useDisclosure();
    const { isOpen: isDownloadOpen, onOpen: onDownloadOpen, onClose: onDownloadClose } = useDisclosure();

    // State for visualization assets
    const [visualizableAssets, setVisualizableAssets] = useState<VisualizableAsset[]>([]);
    const [isLoadingAssets, setIsLoadingAssets] = useState(false);
    const [selectedExploreVersion, setSelectedExploreVersion] = useState<string>('');
    const [selectedAssetPaths, setSelectedAssetPaths] = useState<Set<string>>(new Set());
    const [isAddToProjectOpen, setIsAddToProjectOpen] = useState(false);
    const [targetProjectId, setTargetProjectId] = useState('');
    const [isRegisteringAssets, setIsRegisteringAssets] = useState(false);

    // Search filters
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedFileType, setSelectedFileType] = useState('');

    // Ensure we have a single dandiset, not the response object
    const data = rawData && 'results' in rawData ? null : rawData;

    // Filter assets based on search criteria
    const filteredAssets = visualizableAssets.filter((asset) => {
        const matchesSearchTerm = searchTerm === '' || asset.path.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFileType = selectedFileType === '' || asset.fileType === selectedFileType;
        return matchesSearchTerm && matchesFileType;
    });

    // Get unique file types for the filter dropdown
    const uniqueFileTypes = [...new Set(visualizableAssets.map((asset) => asset.fileType))].sort();
    const selectedNwbAssets = visualizableAssets.filter(
        (asset) => asset.fileType === 'nwb' && asset.assetId && selectedAssetPaths.has(asset.path)
    );
    const groupedAssets = useMemo(() => {
        const groups = new Map<string, VisualizableAsset[]>();
        filteredAssets.forEach((asset) => {
            const subject = asset.path.match(/(?:^|\/)sub-([^/_]+)/)?.[1] || 'Other files';
            const list = groups.get(subject) || [];
            list.push(asset);
            groups.set(subject, list);
        });
        return [...groups.entries()].sort(([left], [right]) => left.localeCompare(right));
    }, [filteredAssets]);

    const { data: projectGroups } = useQuery(projectQueries.list.userProjects(auth.payload.sub?.toString()));
    const writableProjects = useMemo(
        () =>
            projectGroups
                ? [...projectGroups.iOwn, ...projectGroups.adminOf, ...projectGroups.memberOf].filter(
                      (project, index, all) => all.findIndex((candidate) => candidate._id === project._id) === index
                  )
                : [],
        [projectGroups]
    );

    // Fetch version details — prefer published version, fall back to draft
    const publishedVersionData = data?.most_recent_published_version;
    const activeVersion = publishedVersionData || data?.draft_version;
    const { data: versionDetails } = useQuery({
        ...dandiQueries.versionDetails(identifier!, activeVersion?.version || ''),
        enabled: !!identifier && !!activeVersion?.version,
    });

    // Fetch all available versions for the version selector
    const { data: allVersionsData } = useQuery({
        ...dandiQueries.versions(identifier!),
        enabled: !!identifier,
    });

    // Load assets for a specific version by fetching its manifest or asset listing
    const loadAssetsForVersion = useCallback(
        async (version: string) => {
            setIsLoadingAssets(true);
            setVisualizableAssets([]);
            setSelectedAssetPaths(new Set());

            try {
                const files: VisualizableAsset[] = [];
                let nextUrl: string | null =
                    `https://api.dandiarchive.org/api/dandisets/${identifier}/versions/${version}/assets/?page_size=1000`;

                while (nextUrl) {
                    const assetsResponse: Response = await fetch(nextUrl);
                    if (!assetsResponse.ok) throw new Error(`Failed to fetch assets: ${assetsResponse.statusText}`);
                    const assetsData: {
                        results: { asset_id?: string; path?: string; size?: number }[];
                        next: string | null;
                    } = await assetsResponse.json();

                    for (const asset of assetsData.results) {
                        if (asset.path) {
                            files.push({
                                assetId: asset.asset_id,
                                path: asset.path,
                                fileType: getFileTypeFromPath(asset.path),
                                size: asset.size,
                            });
                        }
                    }
                    nextUrl = assetsData.next;
                }

                const visualizableFiles = files.filter(
                    (file) =>
                        file.fileType === 'nii' ||
                        file.fileType === 'nii.gz' ||
                        file.fileType === 'zarr' ||
                        file.fileType === 'nwb'
                );

                setVisualizableAssets(visualizableFiles);

                if (visualizableFiles.length === 0) {
                    toast({
                        title: 'No Visualizable Assets',
                        description: 'No neuroimaging files (.nii, .nii.gz, .zarr, .nwb) found in this version',
                        status: 'warning',
                        duration: 5000,
                        isClosable: true,
                    });
                }
            } catch (error) {
                console.error('Error loading visualization assets:', error);
                toast({
                    title: 'Error Loading Assets',
                    description: `Failed to load visualization assets for dataset ${identifier}`,
                    status: 'error',
                    duration: 5000,
                    isClosable: true,
                });
            } finally {
                setIsLoadingAssets(false);
            }
        },
        [identifier, toast]
    );

    // Action handlers
    const handleVisualize = useCallback(async () => {
        const version = activeVersion?.version;
        if (!version) {
            toast({
                title: 'Error',
                description: 'No version available for visualization',
                status: 'error',
                duration: 3000,
                isClosable: true,
            });
            return;
        }

        setSelectedExploreVersion(version);
        setSearchTerm('');
        setSelectedFileType('');
        onVisualizationOpen();
        await loadAssetsForVersion(version);
    }, [activeVersion, toast, loadAssetsForVersion, onVisualizationOpen]);

    // Auto-trigger visualization or download if coming from list page
    useEffect(() => {
        const shouldVisualize = searchParams.get('visualize') === 'true';
        const shouldDownload = searchParams.get('download') === 'true';

        if (shouldVisualize && activeVersion && !isVisualizationOpen && !isLoadingAssets) {
            // Remove the parameter from URL
            searchParams.delete('visualize');
            setSearchParams(searchParams, { replace: true });

            // Trigger visualization
            handleVisualize();
        }

        if (shouldDownload && data && !isDownloadOpen) {
            // Remove the parameter from URL
            searchParams.delete('download');
            setSearchParams(searchParams, { replace: true });

            // Trigger download modal
            onDownloadOpen();
        }
    }, [
        searchParams,
        activeVersion,
        data,
        isVisualizationOpen,
        isDownloadOpen,
        isLoadingAssets,
        setSearchParams,
        handleVisualize,
        onDownloadOpen,
    ]);

    const registerSelectedAssets = async (project: IProject, version = selectedExploreVersion) => {
        if (!identifier || selectedNwbAssets.length === 0) return;
        setIsRegisteringAssets(true);
        try {
            await axiosInstance.post(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/external/dandi`, {
                project: project._id,
                dandiset: identifier,
                version,
                assets: selectedNwbAssets.map((asset) => ({ asset_id: asset.assetId, path: asset.path })),
            });
            toast({
                title: 'Assets added to Project Data',
                description: `${selectedNwbAssets.length} NWB asset${selectedNwbAssets.length === 1 ? '' : 's'} added to ${project.name}.`,
                status: 'success',
                duration: 5000,
                isClosable: true,
            });
            setIsAddToProjectOpen(false);
        } catch {
            toast({
                title: 'Unable to add assets',
                description: 'The selected DANDI assets could not be registered with this project.',
                status: 'error',
                duration: 5000,
                isClosable: true,
            });
        } finally {
            setIsRegisteringAssets(false);
        }
    };

    const handleDownload = () => {
        onDownloadOpen();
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
            dandiVersion: displayVersion?.version || 'draft',
        },
    };

    if (isError || !identifier) {
        return (
            <Box display="flex">
                <Box margin={AppRoutesStyles.margin} w="100%">
                    <BreadcrumbsChakra
                        mt="4"
                        breadcrumbItems={[
                            { name: 'DANDI Archive', path: '/public-datasets/dandi' },
                            { name: 'Dataset Details' },
                        ]}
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
                        breadcrumbItems={[
                            { name: 'DANDI Archive', path: '/public-datasets/dandi' },
                            { name: 'Loading...' },
                        ]}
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
                        { name: 'DANDI Archive', path: '/public-datasets/dandi' },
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

                                        {publishedVersionData && (
                                            <Badge colorScheme="blue" size="lg">
                                                Published: v{publishedVersionData.version}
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
                                                    Explore Dataset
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
                                {publishedVersionData && (
                                    <Box>
                                        <Text fontWeight="bold" mb="3" fontSize="lg">
                                            Published Version (v{publishedVersionData.version})
                                        </Text>
                                        <VStack align="start" spacing="2" pl="4">
                                            {publishedVersionData.name && (
                                                <Text fontSize="sm">
                                                    <Text as="span" fontWeight="semibold">
                                                        Name:
                                                    </Text>{' '}
                                                    {publishedVersionData.name}
                                                </Text>
                                            )}
                                            <Text fontSize="sm">
                                                <Text as="span" fontWeight="semibold">
                                                    Assets:
                                                </Text>{' '}
                                                {publishedVersionData.asset_count.toLocaleString()} files
                                            </Text>
                                            <Text fontSize="sm">
                                                <Text as="span" fontWeight="semibold">
                                                    Size:
                                                </Text>{' '}
                                                {(publishedVersionData.size / 1024 ** 3).toFixed(2)} GB
                                            </Text>
                                            <Text fontSize="sm">
                                                <Text as="span" fontWeight="semibold">
                                                    Status:
                                                </Text>
                                                <Badge
                                                    ml="2"
                                                    colorScheme={
                                                        publishedVersionData.status === 'Published' ? 'green' : 'yellow'
                                                    }
                                                >
                                                    {publishedVersionData.status}
                                                </Badge>
                                            </Text>
                                            <Text fontSize="sm">
                                                <Text as="span" fontWeight="semibold">
                                                    Published:
                                                </Text>{' '}
                                                {new Date(publishedVersionData.created).toLocaleDateString()}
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
                                                href={`https://gui.dandiarchive.org/#/dandiset/${data.identifier}/${publishedVersionData?.version || 'draft'}/files?location=`}
                                                color="blue.600"
                                                isExternal
                                                _hover={{ textDecoration: 'underline' }}
                                            >
                                                Browse Files
                                            </ChakraLink>
                                        </Text>
                                        {publishedVersionData && (
                                            <Text fontSize="sm">
                                                <ChakraLink
                                                    href={`https://dandiarchive.org/dandiset/${data.identifier}/${publishedVersionData.version}`}
                                                    color="blue.600"
                                                    isExternal
                                                    _hover={{ textDecoration: 'underline' }}
                                                >
                                                    View Published Version v{publishedVersionData.version}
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
                initialDatasets={[
                    {
                        ...projectDataset,
                        metadata: { ...projectDataset.metadata, dandiVersion: selectedExploreVersion },
                    },
                ]}
                lockDatasetVersions
                onCreated={(project, datasets) =>
                    registerSelectedAssets(project, datasets[0]?.metadata.dandiVersion || selectedExploreVersion)
                }
            />

            {/* Download Instructions Modal */}
            <Modal isOpen={isDownloadOpen} onClose={onDownloadClose} size="6xl">
                <ModalOverlay />
                <ModalContent maxW="90vw">
                    <ModalHeader>
                        <VStack align="start" spacing={1}>
                            <HStack spacing={3}>
                                <DownloadIcon color="blue.500" />
                                <Text>Download DANDI Dataset {identifier}</Text>
                            </HStack>
                            <Text fontSize="sm" color="gray.600" fontWeight="normal">
                                Instructions for downloading this dataset using the DANDI client
                            </Text>
                        </VStack>
                    </ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                        <VStack spacing={6} align="stretch">
                            <Alert status="info">
                                <AlertIcon />
                                <Box>
                                    <AlertTitle>DANDI Client Required</AlertTitle>
                                    <AlertDescription>
                                        To download this dataset, you'll need the DANDI Python client installed on your
                                        system.
                                    </AlertDescription>
                                </Box>
                            </Alert>

                            <Tabs variant="enclosed" colorScheme="blue">
                                <TabList>
                                    <Tab>Command Line</Tab>
                                    <Tab>Python API</Tab>
                                    <Tab>Installation</Tab>
                                </TabList>

                                <TabPanels>
                                    {/* Command Line Tab */}
                                    <TabPanel>
                                        <VStack spacing={4} align="stretch">
                                            <Box>
                                                <Text fontWeight="bold" mb={3}>
                                                    Quick Download Command
                                                </Text>
                                                <Box
                                                    bg="gray.50"
                                                    p={4}
                                                    borderRadius="md"
                                                    border="1px"
                                                    borderColor="gray.200"
                                                >
                                                    <Code colorScheme="blue" fontSize="md" p={2} display="block">
                                                        dandi download DANDI:{identifier}
                                                    </Code>
                                                </Box>
                                                <Text fontSize="sm" color="gray.600" mt={2}>
                                                    This will download the latest published version of the dataset to
                                                    your current directory.
                                                </Text>
                                            </Box>

                                            <Divider />

                                            <Box>
                                                <Text fontWeight="bold" mb={3}>
                                                    Download Specific Version
                                                </Text>
                                                <VStack spacing={3} align="stretch">
                                                    {data?.most_recent_published_version && (
                                                        <Box>
                                                            <Text fontSize="sm" mb={2}>
                                                                Published version (
                                                                {data.most_recent_published_version.version}):
                                                            </Text>
                                                            <Box
                                                                bg="gray.50"
                                                                p={4}
                                                                borderRadius="md"
                                                                border="1px"
                                                                borderColor="gray.200"
                                                            >
                                                                <Code
                                                                    colorScheme="green"
                                                                    fontSize="md"
                                                                    p={2}
                                                                    display="block"
                                                                >
                                                                    dandi download DANDI:{identifier}/
                                                                    {data.most_recent_published_version.version}
                                                                </Code>
                                                            </Box>
                                                        </Box>
                                                    )}

                                                    {data?.draft_version && (
                                                        <Box>
                                                            <Text fontSize="sm" mb={2}>
                                                                Draft version:
                                                            </Text>
                                                            <Box
                                                                bg="gray.50"
                                                                p={4}
                                                                borderRadius="md"
                                                                border="1px"
                                                                borderColor="gray.200"
                                                            >
                                                                <Code
                                                                    colorScheme="orange"
                                                                    fontSize="md"
                                                                    p={2}
                                                                    display="block"
                                                                >
                                                                    dandi download DANDI:{identifier}/draft
                                                                </Code>
                                                            </Box>
                                                        </Box>
                                                    )}
                                                </VStack>
                                            </Box>
                                        </VStack>
                                    </TabPanel>

                                    {/* Python API Tab */}
                                    <TabPanel>
                                        <VStack spacing={4} align="stretch">
                                            <Box>
                                                <Text fontWeight="bold" mb={3}>
                                                    Python Script Example
                                                </Text>
                                                <Box
                                                    bg="gray.50"
                                                    p={4}
                                                    borderRadius="md"
                                                    border="1px"
                                                    borderColor="gray.200"
                                                >
                                                    <Code fontSize="sm" p={3} display="block" whiteSpace="pre-wrap">
                                                        {`from dandi.dandiapi import DandiAPIClient

# Initialize the DANDI client
client = DandiAPIClient()

# Get the dandiset
dandiset = client.get_dandiset("${identifier}", "draft")

# Download to current directory
dandiset.download("./")

# Or download to specific path
dandiset.download("./dandi_data/${identifier}")

# Download specific version
published_dandiset = client.get_dandiset("${identifier}", "${data?.most_recent_published_version?.version || 'published'}")
published_dandiset.download("./published_data")`}
                                                    </Code>
                                                </Box>
                                            </Box>

                                            <Box>
                                                <Text fontWeight="bold" mb={3}>
                                                    Iterate Through Assets
                                                </Text>
                                                <Box
                                                    bg="gray.50"
                                                    p={4}
                                                    borderRadius="md"
                                                    border="1px"
                                                    borderColor="gray.200"
                                                >
                                                    <Code fontSize="sm" p={3} display="block" whiteSpace="pre-wrap">
                                                        {`from dandi.dandiapi import DandiAPIClient

client = DandiAPIClient()
dandiset = client.get_dandiset("${identifier}", "draft")

# List all assets
for asset in dandiset.get_assets():
    print(f"Asset: {asset.path}")
    print(f"Size: {asset.size} bytes")
    
    # Download individual asset
    asset.download("./downloads/")
    
    # Or get download URL
    download_url = asset.get_download_url()
    print(f"Download URL: {download_url}")`}
                                                    </Code>
                                                </Box>
                                            </Box>
                                        </VStack>
                                    </TabPanel>

                                    {/* Installation Tab */}
                                    <TabPanel>
                                        <VStack spacing={4} align="stretch">
                                            <Box>
                                                <Text fontWeight="bold" mb={3}>
                                                    Install DANDI Client
                                                </Text>
                                                <Box
                                                    bg="gray.50"
                                                    p={4}
                                                    borderRadius="md"
                                                    border="1px"
                                                    borderColor="gray.200"
                                                >
                                                    <Code colorScheme="blue" fontSize="md" p={2} display="block">
                                                        pip install dandi
                                                    </Code>
                                                </Box>
                                            </Box>

                                            <Box>
                                                <Text fontWeight="bold" mb={3}>
                                                    Verify Installation
                                                </Text>
                                                <Box
                                                    bg="gray.50"
                                                    p={4}
                                                    borderRadius="md"
                                                    border="1px"
                                                    borderColor="gray.200"
                                                >
                                                    <Code fontSize="md" p={2} display="block">
                                                        dandi --version
                                                    </Code>
                                                </Box>
                                            </Box>

                                            <Box>
                                                <Text fontWeight="bold" mb={3}>
                                                    System Requirements
                                                </Text>
                                                <UnorderedList spacing={2} ml={4}>
                                                    <ListItem>Python 3.10 or higher</ListItem>
                                                    <ListItem>Stable internet connection for downloads</ListItem>
                                                    <ListItem>Sufficient disk space for the dataset</ListItem>
                                                    {data?.most_recent_published_version && (
                                                        <ListItem>
                                                            This dataset size:{' '}
                                                            {(
                                                                data.most_recent_published_version.size /
                                                                1024 ** 3
                                                            ).toFixed(2)}{' '}
                                                            GB
                                                        </ListItem>
                                                    )}
                                                </UnorderedList>
                                            </Box>

                                            <Box>
                                                <Text fontWeight="bold" mb={3}>
                                                    Additional Resources
                                                </Text>
                                                <VStack align="stretch" spacing={2}>
                                                    <ChakraLink
                                                        href="https://dandi.readthedocs.io/"
                                                        isExternal
                                                        color="blue.500"
                                                        textDecoration="underline"
                                                    >
                                                        Full DANDI Client Documentation
                                                    </ChakraLink>
                                                    <ChakraLink
                                                        href="https://docs.dandiarchive.org/user-guide-using/accessing-data/downloading/"
                                                        isExternal
                                                        color="blue.500"
                                                        textDecoration="underline"
                                                    >
                                                        DANDI Archive Download Guide
                                                    </ChakraLink>
                                                    <ChakraLink
                                                        href={`https://dandiarchive.org/dandiset/${identifier}`}
                                                        isExternal
                                                        color="blue.500"
                                                        textDecoration="underline"
                                                    >
                                                        View Dataset on DANDI Archive
                                                    </ChakraLink>
                                                </VStack>
                                            </Box>
                                        </VStack>
                                    </TabPanel>
                                </TabPanels>
                            </Tabs>
                        </VStack>
                    </ModalBody>

                    <ModalFooter>
                        <Button colorScheme="blue" onClick={onDownloadClose}>
                            Close
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            {/* Visualization Assets Modal */}
            <Modal isOpen={isVisualizationOpen} onClose={onVisualizationClose} size="6xl">
                <ModalOverlay />
                <ModalContent maxW="1000px" width="calc(100vw - 48px)">
                    <ModalHeader>Explore Assets</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                        <VStack spacing={4} align="start">
                            {/* Version selector */}
                            <HStack spacing={4} width="100%" align="end">
                                <Box>
                                    <Text fontSize="sm" mb={1} fontWeight="medium">
                                        Version:
                                    </Text>
                                    <Select
                                        value={selectedExploreVersion}
                                        onChange={(e) => {
                                            const newVersion = e.target.value;
                                            setSelectedExploreVersion(newVersion);
                                            setSearchTerm('');
                                            setSelectedFileType('');
                                            loadAssetsForVersion(newVersion);
                                        }}
                                        size="sm"
                                        width="250px"
                                    >
                                        {allVersionsData?.results?.map((v) => (
                                            <option key={v.version} value={v.version}>
                                                {v.version === 'draft' ? 'Draft' : `v${v.version} (${v.status})`}
                                            </option>
                                        ))}
                                    </Select>
                                </Box>
                                <Text color="gray.600" fontSize="sm" pb={1}>
                                    {isLoadingAssets
                                        ? 'Loading...'
                                        : searchTerm || selectedFileType
                                          ? `Showing ${filteredAssets.length} of ${visualizableAssets.length} files`
                                          : `${visualizableAssets.length} files available`}
                                </Text>
                            </HStack>

                            {/* Search filters */}
                            {visualizableAssets.length > 0 && (
                                <VStack spacing={3} width="100%" align="stretch">
                                    <HStack spacing={4} width="100%">
                                        <Box flex={1}>
                                            <Text fontSize="sm" mb={1} fontWeight="medium">
                                                Search assets
                                            </Text>
                                            <Input
                                                placeholder="Search subjects, sessions, or filenames..."
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                size="sm"
                                            />
                                        </Box>
                                        <Box>
                                            <Text fontSize="sm" mb={1} fontWeight="medium">
                                                File type
                                            </Text>
                                            <Select
                                                placeholder="All types"
                                                value={selectedFileType}
                                                onChange={(e) => setSelectedFileType(e.target.value)}
                                                size="sm"
                                                width="150px"
                                            >
                                                {uniqueFileTypes.map((fileType) => (
                                                    <option key={fileType} value={fileType}>
                                                        {fileType}
                                                    </option>
                                                ))}
                                            </Select>
                                        </Box>
                                    </HStack>
                                    <HStack justify="space-between" p={2} bg="gray.50" borderRadius="md">
                                        <Checkbox
                                            isChecked={
                                                filteredAssets.filter(
                                                    (asset) => asset.fileType === 'nwb' && asset.assetId
                                                ).length > 0 &&
                                                filteredAssets
                                                    .filter((asset) => asset.fileType === 'nwb' && asset.assetId)
                                                    .every((asset) => selectedAssetPaths.has(asset.path))
                                            }
                                            isIndeterminate={
                                                filteredAssets.some((asset) => selectedAssetPaths.has(asset.path)) &&
                                                !filteredAssets
                                                    .filter((asset) => asset.fileType === 'nwb' && asset.assetId)
                                                    .every((asset) => selectedAssetPaths.has(asset.path))
                                            }
                                            onChange={(event) => {
                                                const selectable = filteredAssets.filter(
                                                    (asset) => asset.fileType === 'nwb' && asset.assetId
                                                );
                                                setSelectedAssetPaths((current) => {
                                                    const next = new Set(current);
                                                    selectable.forEach((asset) =>
                                                        event.target.checked
                                                            ? next.add(asset.path)
                                                            : next.delete(asset.path)
                                                    );
                                                    return next;
                                                });
                                            }}
                                        >
                                            Select all visible NWB assets
                                        </Checkbox>
                                        <Text fontSize="sm" color="gray.600">
                                            {selectedNwbAssets.length} selected
                                        </Text>
                                    </HStack>
                                </VStack>
                            )}

                            {isLoadingAssets ? (
                                <Box textAlign="center" p={8}>
                                    <Text>Loading assets...</Text>
                                </Box>
                            ) : (
                                <Box maxHeight="430px" overflowY="auto" width="100%" borderWidth="1px">
                                    <Accordion allowMultiple defaultIndex={groupedAssets.map((_, index) => index)}>
                                        {groupedAssets.map(([subject, assets]) => (
                                            <AccordionItem key={subject}>
                                                <AccordionButton bg="gray.50" py={2} px={3} _hover={{ bg: 'gray.100' }}>
                                                    <Box flex="1" textAlign="left">
                                                        <Text fontWeight="semibold">{subject}</Text>
                                                        <Text fontSize="xs" color="gray.600">
                                                            {assets.length} asset{assets.length === 1 ? '' : 's'}
                                                        </Text>
                                                    </Box>
                                                    <AccordionIcon />
                                                </AccordionButton>
                                                <AccordionPanel p={0}>
                                                    <Table size="sm" width="100%" sx={{ tableLayout: 'fixed' }}>
                                                        <Thead>
                                                            <Tr>
                                                                <Th width="44px" px={2} py={2} />
                                                                <Th width="170px" px={4} py={2}>
                                                                    Session
                                                                </Th>
                                                                <Th width="112px" px={3} py={2}>
                                                                    Type
                                                                </Th>
                                                                <Th px={4} py={2}>
                                                                    Asset
                                                                </Th>
                                                            </Tr>
                                                        </Thead>
                                                        <Tbody>
                                                            {assets.map((asset) => {
                                                                const subject =
                                                                    asset.path.match(/(?:^|\/)sub-([^/_]+)/)?.[1] || '';
                                                                const fullSession =
                                                                    asset.path.match(/(?:^|[_/])ses-([^_/]+)/)?.[1] ||
                                                                    '—';
                                                                const session =
                                                                    subject && fullSession.startsWith(`${subject}-`)
                                                                        ? fullSession.slice(subject.length + 1)
                                                                        : fullSession;
                                                                const filename =
                                                                    asset.path.split('/').pop() || asset.path;
                                                                const assetLabel = filename.replace(
                                                                    /^sub-[^_]+_ses-[^_]+_/,
                                                                    ''
                                                                );
                                                                const selectable =
                                                                    asset.fileType === 'nwb' && !!asset.assetId;
                                                                return (
                                                                    <Tr key={asset.path}>
                                                                        <Td px={2} py={1.5}>
                                                                            <Checkbox
                                                                                isChecked={selectedAssetPaths.has(
                                                                                    asset.path
                                                                                )}
                                                                                isDisabled={!selectable}
                                                                                aria-label={`Select ${filename}`}
                                                                                onChange={() =>
                                                                                    setSelectedAssetPaths((current) => {
                                                                                        const next = new Set(current);
                                                                                        next.has(asset.path)
                                                                                            ? next.delete(asset.path)
                                                                                            : next.add(asset.path);
                                                                                        return next;
                                                                                    })
                                                                                }
                                                                            />
                                                                        </Td>
                                                                        <Td width="170px" px={4} py={1.5}>
                                                                            <Text
                                                                                fontSize="sm"
                                                                                noOfLines={1}
                                                                                title={session}
                                                                            >
                                                                                {session}
                                                                            </Text>
                                                                        </Td>
                                                                        <Td px={3} py={1.5}>
                                                                            <Badge
                                                                                colorScheme={
                                                                                    asset.fileType === 'nwb'
                                                                                        ? 'purple'
                                                                                        : asset.fileType === 'zarr'
                                                                                          ? 'green'
                                                                                          : 'blue'
                                                                                }
                                                                            >
                                                                                {asset.fileType}
                                                                            </Badge>
                                                                        </Td>
                                                                        <Td px={4} py={1.5}>
                                                                            <Text
                                                                                fontSize="sm"
                                                                                title={asset.path}
                                                                                sx={{
                                                                                    direction: 'rtl',
                                                                                    textAlign: 'left',
                                                                                    unicodeBidi: 'plaintext',
                                                                                    whiteSpace: 'nowrap',
                                                                                    overflow: 'hidden',
                                                                                    textOverflow: 'ellipsis',
                                                                                }}
                                                                            >
                                                                                {assetLabel || filename}
                                                                            </Text>
                                                                        </Td>
                                                                    </Tr>
                                                                );
                                                            })}
                                                        </Tbody>
                                                    </Table>
                                                </AccordionPanel>
                                            </AccordionItem>
                                        ))}
                                    </Accordion>
                                </Box>
                            )}

                            {visualizableAssets.length === 0 && !isLoadingAssets && (
                                <Box textAlign="center" p={8}>
                                    <Text>No visualizable assets found in this dataset.</Text>
                                </Box>
                            )}

                            {visualizableAssets.length > 0 && filteredAssets.length === 0 && (
                                <Box textAlign="center" p={8}>
                                    <Text>No assets match your search criteria.</Text>
                                    <Text fontSize="sm" color="gray.500" mt={2}>
                                        Try adjusting your search term or file type filter.
                                    </Text>
                                </Box>
                            )}
                        </VStack>
                    </ModalBody>

                    <ModalFooter>
                        <HStack>
                            <Button onClick={onVisualizationClose}>Close</Button>
                            <Button
                                colorScheme="blue"
                                leftIcon={<FolderPlus size={16} />}
                                isDisabled={selectedNwbAssets.length === 0}
                                onClick={() => {
                                    if (!auth.jwt || !auth.payload.sub) {
                                        toast({
                                            title: 'Authentication Required',
                                            description: 'Please log in to add assets to a project.',
                                            status: 'warning',
                                            duration: 5000,
                                            isClosable: true,
                                        });
                                        return;
                                    }
                                    setIsAddToProjectOpen(true);
                                }}
                            >
                                Add {selectedNwbAssets.length || ''} to Project Data
                            </Button>
                        </HStack>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            <Modal isOpen={isAddToProjectOpen} onClose={() => setIsAddToProjectOpen(false)} size="lg">
                <ModalOverlay />
                <ModalContent>
                    <ModalHeader>Add DANDI assets to Project Data</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                        <VStack spacing={4} align="stretch">
                            <Alert status="info">
                                <AlertIcon />
                                <Text fontSize="sm">
                                    {selectedNwbAssets.length} selected NWB asset
                                    {selectedNwbAssets.length === 1 ? '' : 's'} will be registered as virtual neuro/nwb
                                    datasets. The asset bytes remain in DANDI.
                                </Text>
                            </Alert>
                            <FormControl>
                                <FormLabel>Existing project</FormLabel>
                                <Select
                                    placeholder="Choose a project"
                                    value={targetProjectId}
                                    onChange={(event) => setTargetProjectId(event.target.value)}
                                >
                                    {writableProjects.map((project) => (
                                        <option key={project._id} value={project._id}>
                                            {project.name}
                                        </option>
                                    ))}
                                </Select>
                            </FormControl>
                            {writableProjects.length === 0 && (
                                <Text fontSize="sm" color="gray.600">
                                    No writable projects were found. Create a new project to continue.
                                </Text>
                            )}
                        </VStack>
                    </ModalBody>
                    <ModalFooter justifyContent="space-between">
                        <Button
                            variant="outline"
                            leftIcon={<FolderPlus size={16} />}
                            onClick={() => {
                                setIsAddToProjectOpen(false);
                                onVisualizationClose();
                                onCreateProjectOpen();
                            }}
                        >
                            Create new project
                        </Button>
                        <HStack>
                            <Button onClick={() => setIsAddToProjectOpen(false)}>Cancel</Button>
                            <Button
                                colorScheme="blue"
                                isLoading={isRegisteringAssets}
                                isDisabled={!targetProjectId}
                                onClick={() => {
                                    const project = writableProjects.find(
                                        (candidate) => candidate._id === targetProjectId
                                    );
                                    if (project) registerSelectedAssets(project);
                                }}
                            >
                                Add to project
                            </Button>
                        </HStack>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </Box>
    );
}

export default DANDIDetailPage;
