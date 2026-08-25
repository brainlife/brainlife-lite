import AppRoutesStyles from '@/AppRoutes.styles';
import BreadcrumbsChakra from '@/components/BreadcrumbsChakra';
import { emberQueries } from '@/hooks/EmberQueries';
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
    Button,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalCloseButton,
    ModalBody,
    ModalFooter,
    Checkbox,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    Select,
    Alert,
    AlertIcon,
    useDisclosure,
    useToast,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import emberLogo from './img/ember-logo-BRFrWvat.png';
import axios from 'axios';
import axiosInstance from '@/axios.config';
import { useMemo, useState } from 'react';
import { projectQueries } from '@/hooks/projectQueries';
import { useAuth } from '@/contexts/AuthContext';
import { IProject, IProjectDataset } from '@/models/Project.model';
import { FolderPlus } from 'lucide-react';
import { CreateProjectModal } from '@/components/CreateProjectModal';

interface EmberAsset {
    asset_id: string;
    path: string;
    size: number;
}

function EMBERDetailPage() {
    const { id: identifier } = useParams<{ id: string }>();
    const { data: rawData, isLoading, isError } = useQuery(emberQueries.detail(identifier!));
    const { auth } = useAuth();
    const toast = useToast();
    const explorer = useDisclosure();
    const createProject = useDisclosure();
    const [assets, setAssets] = useState<EmberAsset[]>([]);
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [loadingAssets, setLoadingAssets] = useState(false);
    const [projectId, setProjectId] = useState('');
    const [registering, setRegistering] = useState(false);
    const { data: projectGroups } = useQuery(projectQueries.list.userProjects(auth.payload.sub?.toString()));
    const projects = useMemo(
        () => (projectGroups ? [...projectGroups.iOwn, ...projectGroups.adminOf, ...projectGroups.memberOf] : []),
        [projectGroups]
    );

    // Ensure we have a single dataset, not the response object
    const data = rawData && 'results' in rawData ? null : rawData;

    if (isError || !identifier) {
        return (
            <Box display="flex">
                <Box margin={AppRoutesStyles.margin} w="100%">
                    <BreadcrumbsChakra
                        mt="4"
                        breadcrumbItems={[
                            { name: 'EMBER Archive', path: '/public-datasets/ember' },
                            { name: 'Dataset Details' },
                        ]}
                    />
                    <Text color="error">
                        There was an error loading the EMBER dataset details. Please go back and try again.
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
                            { name: 'EMBER Archive', path: '/public-datasets/ember' },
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

    const publishedVersion = data.most_recent_published_version;
    const displayVersion = publishedVersion || data.draft_version;
    const nwbAssets = assets.filter((asset) => asset.path.toLowerCase().endsWith('.nwb'));
    const selectedAssets = nwbAssets.filter((asset) => selected.has(asset.asset_id));
    const projectDataset: IProjectDataset = {
        type: 'ember',
        id: `ember/${identifier}`,
        metadata: {
            provider: 'ember',
            originalId: identifier,
            dandiVersion: displayVersion?.version,
            name: displayVersion?.name || `EMBER Dataset ${identifier}`,
        },
    };

    const openExplorer = async () => {
        if (!displayVersion?.version) return;
        explorer.onOpen();
        setLoadingAssets(true);
        setSelected(new Set());
        try {
            const loaded: EmberAsset[] = [];
            let next: string | null =
                `https://api-dandi.emberarchive.org/api/dandisets/${identifier}/versions/${displayVersion.version}/assets/?page_size=1000`;
            while (next) {
                const response: { data: { results: EmberAsset[]; next: string | null } } = await axios.get(next);
                loaded.push(...response.data.results);
                next = response.data.next;
            }
            setAssets(loaded);
        } catch {
            toast({ title: 'Unable to load EMBER assets', status: 'error' });
        } finally {
            setLoadingAssets(false);
        }
    };

    const registerAssets = async (project: IProject) => {
        if (!displayVersion?.version || selectedAssets.length === 0) return;
        setRegistering(true);
        try {
            await axiosInstance.post(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/external/ember`, {
                project: project._id,
                dandiset: identifier,
                version: displayVersion.version,
                assets: selectedAssets.map((asset) => ({ asset_id: asset.asset_id, path: asset.path })),
            });
            toast({
                title: 'Assets added to Project Data',
                description: `${selectedAssets.length} virtual NWB dataset${selectedAssets.length === 1 ? '' : 's'} added to ${project.name}.`,
                status: 'success',
            });
            explorer.onClose();
        } catch {
            toast({ title: 'Unable to add EMBER assets', status: 'error' });
        } finally {
            setRegistering(false);
        }
    };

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
                        { name: 'EMBER Archive', path: '/public-datasets/ember' },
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
                                    <Image src={emberLogo} alt="EMBER Logo" boxSize="80px" />
                                </Box>

                                {/* Main Content Section */}
                                <VStack align="start" spacing="3" flex="1">
                                    <Text fontSize="2xl" fontWeight="bold">
                                        EMBER Dataset {data.identifier}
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
                                    <Button
                                        leftIcon={<FolderPlus size={16} />}
                                        colorScheme="blue"
                                        onClick={openExplorer}
                                    >
                                        Explore Dataset
                                    </Button>
                                </VStack>
                            </HStack>

                            <Divider my="6" />

                            <VStack align="start" spacing="6">
                                {/* Version Details */}
                                {displayVersion && (
                                    <Box>
                                        <Text fontWeight="bold" mb="3" fontSize="lg">
                                            {publishedVersion ? 'Published Version' : 'Draft Version'}
                                            {displayVersion.version && ` (v${displayVersion.version})`}
                                        </Text>
                                        <VStack align="start" spacing="2" pl="4">
                                            {displayVersion.name && (
                                                <Text fontSize="sm">
                                                    <Text as="span" fontWeight="semibold">
                                                        Name:
                                                    </Text>{' '}
                                                    {displayVersion.name}
                                                </Text>
                                            )}
                                            <Text fontSize="sm">
                                                <Text as="span" fontWeight="semibold">
                                                    Assets:
                                                </Text>{' '}
                                                {displayVersion.asset_count.toLocaleString()} files
                                            </Text>
                                            <Text fontSize="sm">
                                                <Text as="span" fontWeight="semibold">
                                                    Size:
                                                </Text>{' '}
                                                {(displayVersion.size / 1024 ** 3).toFixed(2)} GB
                                            </Text>
                                            <Text fontSize="sm">
                                                <Text as="span" fontWeight="semibold">
                                                    Status:
                                                </Text>
                                                <Badge
                                                    ml="2"
                                                    colorScheme={displayVersion.status === 'Valid' ? 'green' : 'yellow'}
                                                >
                                                    {displayVersion.status}
                                                </Badge>
                                            </Text>
                                            <Text fontSize="sm">
                                                <Text as="span" fontWeight="semibold">
                                                    Created:
                                                </Text>{' '}
                                                {new Date(displayVersion.created).toLocaleDateString()}
                                            </Text>
                                            <Text fontSize="sm">
                                                <Text as="span" fontWeight="semibold">
                                                    Modified:
                                                </Text>{' '}
                                                {new Date(displayVersion.modified).toLocaleDateString()}
                                            </Text>
                                        </VStack>
                                    </Box>
                                )}

                                {/* Dataset Statistics */}
                                <Box>
                                    <Text fontWeight="bold" mb="3" fontSize="lg">
                                        Dataset Statistics
                                    </Text>
                                    <HStack spacing="4" flexWrap="wrap" pl="4">
                                        <Badge colorScheme="purple" size="lg">
                                            ID: {data.identifier}
                                        </Badge>
                                        {data.embargo_status && (
                                            <Badge colorScheme="gray" size="lg">
                                                {data.embargo_status}
                                            </Badge>
                                        )}
                                    </HStack>
                                </Box>

                                {/* External Links */}
                                <Box>
                                    <Text fontWeight="bold" mb="3" fontSize="lg">
                                        Links
                                    </Text>
                                    <VStack align="start" spacing="2" pl="4">
                                        <Text fontSize="sm">
                                            <ChakraLink
                                                href={`https://dandi.emberarchive.org/dandiset/${data.identifier}/${displayVersion?.version || 'draft'}/files?location=`}
                                                color="blue.600"
                                                isExternal
                                                _hover={{ textDecoration: 'underline' }}
                                            >
                                                Browse Files
                                            </ChakraLink>
                                        </Text>
                                        <Text fontSize="sm">
                                            <ChakraLink
                                                href={`https://api-dandi.emberarchive.org/api/dandisets/${data.identifier}/`}
                                                color="blue.600"
                                                isExternal
                                                _hover={{ textDecoration: 'underline' }}
                                            >
                                                View API Details
                                            </ChakraLink>
                                        </Text>
                                    </VStack>
                                </Box>
                            </VStack>
                        </CardBody>
                    </Card>
                </Box>
            </Box>
            <Modal isOpen={explorer.isOpen} onClose={explorer.onClose} size="4xl">
                <ModalOverlay />
                <ModalContent maxW="1000px" width="calc(100vw - 48px)">
                    <ModalHeader>Explore EMBER Assets</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                        <VStack align="stretch" spacing={4}>
                            <Alert status="info">
                                <AlertIcon />
                                Only NWB assets are currently selectable because they map to neuro/nwb. Other formats
                                remain visible until a Brainlife datatype mapping is defined.
                            </Alert>
                            <HStack justify="space-between">
                                <Checkbox
                                    isChecked={
                                        nwbAssets.length > 0 && nwbAssets.every((asset) => selected.has(asset.asset_id))
                                    }
                                    onChange={(event) =>
                                        setSelected(
                                            event.target.checked
                                                ? new Set(nwbAssets.map((asset) => asset.asset_id))
                                                : new Set()
                                        )
                                    }
                                >
                                    Select all NWB assets
                                </Checkbox>
                                <Text>{selectedAssets.length} selected</Text>
                            </HStack>
                            {loadingAssets ? (
                                <Skeleton height="360px" />
                            ) : (
                                <Box maxH="430px" overflowY="auto" borderWidth="1px">
                                    <Table size="sm">
                                        <Thead>
                                            <Tr>
                                                <Th width="44px" />
                                                <Th>Subject / Session</Th>
                                                <Th>Asset</Th>
                                                <Th>Type</Th>
                                            </Tr>
                                        </Thead>
                                        <Tbody>
                                            {assets.map((asset) => {
                                                const subject = asset.path.match(/(?:^|\/)sub-([^/_]+)/)?.[1] || '—';
                                                const session = asset.path.match(/(?:^|[_/])ses-([^_/]+)/)?.[1] || '—';
                                                const filename = asset.path.split('/').pop() || asset.path;
                                                const selectable = asset.path.toLowerCase().endsWith('.nwb');
                                                return (
                                                    <Tr key={asset.asset_id} opacity={selectable ? 1 : 0.55}>
                                                        <Td>
                                                            <Checkbox
                                                                isDisabled={!selectable}
                                                                isChecked={selected.has(asset.asset_id)}
                                                                onChange={() =>
                                                                    setSelected((current) => {
                                                                        const next = new Set(current);
                                                                        next.has(asset.asset_id)
                                                                            ? next.delete(asset.asset_id)
                                                                            : next.add(asset.asset_id);
                                                                        return next;
                                                                    })
                                                                }
                                                            />
                                                        </Td>
                                                        <Td>
                                                            {subject} / {session}
                                                        </Td>
                                                        <Td>
                                                            <Text noOfLines={1} title={asset.path}>
                                                                {filename}
                                                            </Text>
                                                        </Td>
                                                        <Td>
                                                            <Badge>{filename.split('.').pop()?.toUpperCase()}</Badge>
                                                        </Td>
                                                    </Tr>
                                                );
                                            })}
                                        </Tbody>
                                    </Table>
                                </Box>
                            )}
                            <Select
                                placeholder="Choose an existing project"
                                value={projectId}
                                onChange={(event) => setProjectId(event.target.value)}
                            >
                                {projects.map((project) => (
                                    <option key={project._id} value={project._id}>
                                        {project.name}
                                    </option>
                                ))}
                            </Select>
                        </VStack>
                    </ModalBody>
                    <ModalFooter gap={2}>
                        <Button
                            variant="outline"
                            leftIcon={<FolderPlus size={16} />}
                            isDisabled={selectedAssets.length === 0}
                            onClick={() => {
                                explorer.onClose();
                                createProject.onOpen();
                            }}
                        >
                            Create new project
                        </Button>
                        <Button onClick={explorer.onClose}>Close</Button>
                        <Button
                            colorScheme="blue"
                            isLoading={registering}
                            isDisabled={!projectId || selectedAssets.length === 0}
                            onClick={() => {
                                const project = projects.find((candidate) => candidate._id === projectId);
                                if (project) registerAssets(project);
                            }}
                        >
                            Add to Project Data
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
            <CreateProjectModal
                isOpen={createProject.isOpen}
                onClose={createProject.onClose}
                initialDatasets={[projectDataset]}
                lockDatasetVersions
                onCreated={(project) => registerAssets(project)}
            />
        </Box>
    );
}

export default EMBERDetailPage;
