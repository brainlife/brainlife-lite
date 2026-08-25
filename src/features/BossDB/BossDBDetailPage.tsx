import AppRoutesStyles from '@/AppRoutes.styles';
import BreadcrumbsChakra from '@/components/BreadcrumbsChakra';
import { bossDBQueries } from '@/hooks/BossDBQueries';
import {
    Box,
    Text,
    Skeleton,
    Card,
    CardBody,
    Avatar,
    VStack,
    HStack,
    Badge,
    Divider,
    Link as ChakraLink,
    Button,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalCloseButton,
    ModalBody,
    ModalFooter,
    Checkbox,
    Input,
    Select,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    useDisclosure,
    useToast,
    Alert,
    AlertIcon,
    FormControl,
    FormLabel,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useMemo, useState } from 'react';
import axios from 'axios';
import axiosInstance from '@/axios.config';
import { resolveBossDBSourceConfig } from './BossDB.helpers';
import { projectQueries } from '@/hooks/projectQueries';
import { useAuth } from '@/contexts/AuthContext';
import { IProject, IProjectDataset } from '@/models/Project.model';
import { FolderPlus } from 'lucide-react';
import { CreateProjectModal } from '@/components/CreateProjectModal';

interface BossChannel {
    name: string;
    type: string;
    datatype: string;
}

function BossDBDetailPage() {
    const { id } = useParams<{ id: string }>();
    const { data: rawData, isLoading, isError } = useQuery(bossDBQueries.detail(id!));
    const { auth } = useAuth();
    const toast = useToast();
    const explorer = useDisclosure();
    const addToProject = useDisclosure();
    const createProject = useDisclosure();
    const [experiments, setExperiments] = useState<string[]>([]);
    const [experiment, setExperiment] = useState('');
    const [channels, setChannels] = useState<BossChannel[]>([]);
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [projectId, setProjectId] = useState('');
    const [loading, setLoading] = useState(false);
    const [registering, setRegistering] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [channelType, setChannelType] = useState('');
    const { data: projectGroups } = useQuery(projectQueries.list.userProjects(auth.payload.sub?.toString()));
    const projects = useMemo(
        () => (projectGroups ? [...projectGroups.iOwn, ...projectGroups.adminOf, ...projectGroups.memberOf] : []),
        [projectGroups]
    );
    const filteredChannels = channels.filter((channel) => {
        const matchesSearch = channel.name.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesSearch && (!channelType || channel.type === channelType);
    });
    const channelTypes = [...new Set(channels.map((channel) => channel.type).filter(Boolean))].sort();

    // Ensure we have a single collection, not an array
    const data = Array.isArray(rawData) ? rawData[0] : rawData;

    if (isError || !id) {
        return (
            <Box display="flex">
                <Box margin={AppRoutesStyles.margin} w="100%">
                    <BreadcrumbsChakra
                        mt="4"
                        breadcrumbItems={[
                            { name: 'BossDB', path: '/public-datasets/bossdb' },
                            { name: 'Collection Details' },
                        ]}
                    />
                    <Text color="error">
                        There was an error loading the BossDB collection details. Please go back and try again.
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
                        breadcrumbItems={[{ name: 'BossDB', path: '/public-datasets/bossdb' }, { name: 'Loading...' }]}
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

    const collection = resolveBossDBSourceConfig(data).prefix.replace(/\/+$/, '');
    const projectDataset: IProjectDataset = {
        type: 'bossdb',
        id: `bossdb/${collection}`,
        metadata: { originalId: collection, name: data.name },
    };
    const openExplorer = async () => {
        explorer.onOpen();
        setLoading(true);
        setSelected(new Set());
        setExperiment('');
        setChannels([]);
        setSearchTerm('');
        setChannelType('');
        try {
            // BossDB's public API must not receive the Brainlife JWT. The shared
            // axiosInstance adds it globally, and BossDB rejects that foreign token.
            const response = await axios.get<{ experiments: string[] }>(
                `https://api.bossdb.io/v1/collection/${encodeURIComponent(collection)}/experiment/`
            );
            setExperiments(response.data.experiments || []);
        } catch {
            toast({ title: 'Unable to load BossDB experiments', status: 'error' });
        } finally {
            setLoading(false);
        }
    };
    const loadChannels = async (name: string) => {
        setExperiment(name);
        setLoading(true);
        setSelected(new Set());
        setSearchTerm('');
        setChannelType('');
        try {
            const base = `https://api.bossdb.io/v1/collection/${encodeURIComponent(collection)}/experiment/${encodeURIComponent(name)}`;
            const list = await axios.get<{ channels: string[] }>(`${base}/channel/`);
            const details = await Promise.all(
                (list.data.channels || []).map((channel) =>
                    axios
                        .get<BossChannel>(`${base}/channel/${encodeURIComponent(channel)}/`)
                        .then((response) => response.data)
                )
            );
            setChannels(details);
        } catch {
            toast({ title: 'Unable to load BossDB channels', status: 'error' });
        } finally {
            setLoading(false);
        }
    };
    const registerChannels = async (project: IProject) => {
        if (!experiment || selected.size === 0) return;
        setRegistering(true);
        try {
            await axiosInstance.post(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/external/bossdb`, {
                project: project._id,
                collection,
                channels: [...selected].map((channel) => ({ experiment, channel })),
            });
            toast({ title: 'Channels added to Project Data', status: 'success' });
            addToProject.onClose();
            explorer.onClose();
        } catch {
            toast({ title: 'Unable to add BossDB channels', status: 'error' });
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
                    breadcrumbItems={[{ name: 'BossDB', path: '/public-datasets/bossdb' }, { name: data.name }]}
                />

                <Box mt="6">
                    <Card>
                        <CardBody>
                            <HStack spacing="6" align="start">
                                {data.hero ? (
                                    <Avatar src={data.hero} size="2xl" name={data.name} />
                                ) : (
                                    <Avatar size="2xl" name={data.name} />
                                )}

                                <VStack align="start" spacing="3" flex="1">
                                    <Text fontSize="2xl" fontWeight="bold">
                                        {data.name}
                                    </Text>

                                    <HStack spacing="2" flexWrap="wrap">
                                        <Badge colorScheme={data.public ? 'green' : 'orange'} size="lg">
                                            {data.public ? 'Public' : 'Private'}
                                        </Badge>

                                        {data.species.length > 0 && (
                                            <Badge colorScheme="blue" size="lg">
                                                {data.species
                                                    .map((s) => (typeof s === 'string' ? s : JSON.stringify(s)))
                                                    .join(', ')}
                                            </Badge>
                                        )}

                                        {data.status && (
                                            <Badge
                                                colorScheme={
                                                    data.status.toLowerCase() === 'complete' ? 'green' : 'yellow'
                                                }
                                                size="lg"
                                            >
                                                {data.status}
                                            </Badge>
                                        )}
                                    </HStack>

                                    <VStack align="start" spacing="1">
                                        <Text color="gray.600">
                                            Created: {new Date(data.date).toLocaleDateString()}
                                        </Text>
                                        {data.brainloc && <Text color="gray.600">Brain Region: {data.brainloc}</Text>}
                                    </VStack>

                                    <Text>{data.blurb}</Text>
                                    <Button
                                        colorScheme="blue"
                                        leftIcon={<FolderPlus size={16} />}
                                        onClick={openExplorer}
                                    >
                                        Explore Dataset
                                    </Button>
                                </VStack>
                            </HStack>

                            <Divider my="6" />

                            <VStack align="start" spacing="4">
                                {data.tags.length > 0 && (
                                    <Box>
                                        <Text fontWeight="bold" mb="2">
                                            Tags:
                                        </Text>
                                        <HStack spacing="2" flexWrap="wrap">
                                            {data.tags.map((tag, index) => (
                                                <Badge key={index} colorScheme="purple">
                                                    {typeof tag === 'string' ? tag : JSON.stringify(tag)}
                                                </Badge>
                                            ))}
                                        </HStack>
                                    </Box>
                                )}

                                {data.publications.length > 0 && (
                                    <Box>
                                        <Text fontWeight="bold" mb="2">
                                            Publications:
                                        </Text>
                                        <VStack align="start" spacing="2">
                                            {data.publications.map((pub, index) => (
                                                <Text key={index} fontSize="sm">
                                                    • {pub.name || pub.url || `Publication ${index + 1}`}
                                                </Text>
                                            ))}
                                        </VStack>
                                    </Box>
                                )}

                                {data.dataTypes.length > 0 && (
                                    <Box>
                                        <Text fontWeight="bold" mb="2">
                                            Data Types:
                                        </Text>
                                        <HStack spacing="2" flexWrap="wrap">
                                            {data.dataTypes.map((type, index) => (
                                                <Badge key={index} colorScheme="green">
                                                    {typeof type === 'string' ? type : JSON.stringify(type)}
                                                </Badge>
                                            ))}
                                        </HStack>
                                    </Box>
                                )}

                                {data.brainloc && (
                                    <Box>
                                        <Text fontWeight="bold" mb="2">
                                            Brain Location:
                                        </Text>
                                        <Text fontSize="sm">{data.brainloc}</Text>
                                    </Box>
                                )}

                                {data.description.length > 0 && (
                                    <Box>
                                        <Text fontWeight="bold" mb="2">
                                            Description:
                                        </Text>
                                        <VStack align="start" spacing="2">
                                            {data.description.map((desc, index) => (
                                                <Text key={index} fontSize="sm">
                                                    {typeof desc === 'string' ? desc : JSON.stringify(desc)}
                                                </Text>
                                            ))}
                                        </VStack>
                                    </Box>
                                )}

                                {data.status && (
                                    <Box>
                                        <Text fontWeight="bold" mb="2">
                                            Status:
                                        </Text>
                                        <Badge
                                            colorScheme={data.status.toLowerCase() === 'complete' ? 'green' : 'yellow'}
                                            size="lg"
                                        >
                                            {data.status}
                                        </Badge>
                                    </Box>
                                )}

                                {data.doi && (
                                    <Box>
                                        <Text fontWeight="bold" mb="2">
                                            DOI:
                                        </Text>
                                        <Text fontSize="sm" color="blue.600">
                                            {data.doi}
                                        </Text>
                                    </Box>
                                )}

                                {data.links.length > 0 && (
                                    <Box>
                                        <Text fontWeight="bold" mb="2">
                                            Related Links:
                                        </Text>
                                        <VStack align="start" spacing="2">
                                            {data.links.map((link, index) => (
                                                <Text key={index} fontSize="sm">
                                                    <ChakraLink
                                                        href={link.url}
                                                        color="blue.600"
                                                        isExternal
                                                        _hover={{ textDecoration: 'underline' }}
                                                    >
                                                        {link.name}
                                                    </ChakraLink>
                                                </Text>
                                            ))}
                                        </VStack>
                                    </Box>
                                )}
                            </VStack>
                        </CardBody>
                    </Card>
                </Box>
            </Box>
            <Modal isOpen={explorer.isOpen} onClose={explorer.onClose} size="6xl">
                <ModalOverlay />
                <ModalContent maxW="1000px" width="calc(100vw - 48px)">
                    <ModalHeader>Explore Assets</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                        <VStack align="stretch" spacing={4}>
                            <HStack spacing={4} align="end">
                                <Box>
                                    <Text fontSize="sm" mb={1} fontWeight="medium">
                                        Experiment:
                                    </Text>
                                    <Select
                                        placeholder="Choose an experiment"
                                        value={experiment}
                                        onChange={(event) => loadChannels(event.target.value)}
                                        size="sm"
                                        width="280px"
                                    >
                                        {experiments.map((name) => (
                                            <option key={name} value={name}>
                                                {name}
                                            </option>
                                        ))}
                                    </Select>
                                </Box>
                                <Text color="gray.600" fontSize="sm" pb={1}>
                                    {loading
                                        ? 'Loading...'
                                        : experiment
                                          ? `${channels.length} channels available`
                                          : `${experiments.length} experiments available`}
                                </Text>
                            </HStack>
                            {experiment && channels.length > 0 && (
                                <VStack spacing={3} align="stretch">
                                    <HStack spacing={4}>
                                        <Box flex={1}>
                                            <Text fontSize="sm" mb={1} fontWeight="medium">
                                                Search channels
                                            </Text>
                                            <Input
                                                placeholder="Search channel names..."
                                                value={searchTerm}
                                                onChange={(event) => setSearchTerm(event.target.value)}
                                                size="sm"
                                            />
                                        </Box>
                                        <Box>
                                            <Text fontSize="sm" mb={1} fontWeight="medium">
                                                Channel type
                                            </Text>
                                            <Select
                                                placeholder="All types"
                                                value={channelType}
                                                onChange={(event) => setChannelType(event.target.value)}
                                                size="sm"
                                                width="170px"
                                            >
                                                {channelTypes.map((type) => (
                                                    <option key={type} value={type}>
                                                        {type}
                                                    </option>
                                                ))}
                                            </Select>
                                        </Box>
                                    </HStack>
                                    <HStack justify="space-between" p={2} bg="gray.50" borderRadius="md">
                                        <Checkbox
                                            isChecked={
                                                filteredChannels.length > 0 &&
                                                filteredChannels.every((channel) => selected.has(channel.name))
                                            }
                                            isIndeterminate={
                                                filteredChannels.some((channel) => selected.has(channel.name)) &&
                                                !filteredChannels.every((channel) => selected.has(channel.name))
                                            }
                                            onChange={(event) =>
                                                setSelected((current) => {
                                                    const next = new Set(current);
                                                    filteredChannels.forEach((channel) =>
                                                        event.target.checked
                                                            ? next.add(channel.name)
                                                            : next.delete(channel.name)
                                                    );
                                                    return next;
                                                })
                                            }
                                        >
                                            Select all visible channels
                                        </Checkbox>
                                        <Text fontSize="sm" color="gray.600">
                                            {selected.size} selected
                                        </Text>
                                    </HStack>
                                </VStack>
                            )}
                            {loading ? (
                                <Skeleton height="360px" />
                            ) : (
                                experiment && (
                                    <Box maxH="430px" overflowY="auto" borderWidth="1px">
                                        <Table size="sm" sx={{ tableLayout: 'fixed' }}>
                                            <Thead>
                                                <Tr>
                                                    <Th width="44px" />
                                                    <Th>Channel</Th>
                                                    <Th width="170px">Type</Th>
                                                    <Th width="190px">Datatype</Th>
                                                </Tr>
                                            </Thead>
                                            <Tbody>
                                                {filteredChannels.map((channel) => (
                                                    <Tr key={channel.name}>
                                                        <Td>
                                                            <Checkbox
                                                                isChecked={selected.has(channel.name)}
                                                                aria-label={`Select ${channel.name}`}
                                                                onChange={() =>
                                                                    setSelected((current) => {
                                                                        const next = new Set(current);
                                                                        next.has(channel.name)
                                                                            ? next.delete(channel.name)
                                                                            : next.add(channel.name);
                                                                        return next;
                                                                    })
                                                                }
                                                            />
                                                        </Td>
                                                        <Td>
                                                            <Text noOfLines={1} title={channel.name}>
                                                                {channel.name}
                                                            </Text>
                                                        </Td>
                                                        <Td>
                                                            <Badge>{channel.type || '—'}</Badge>
                                                        </Td>
                                                        <Td>{channel.datatype || '—'}</Td>
                                                    </Tr>
                                                ))}
                                            </Tbody>
                                        </Table>
                                    </Box>
                                )
                            )}
                            {experiment && !loading && filteredChannels.length === 0 && (
                                <Box textAlign="center" p={8} borderWidth="1px">
                                    <Text>No channels match the current filters.</Text>
                                </Box>
                            )}
                        </VStack>
                    </ModalBody>
                    <ModalFooter>
                        <HStack>
                            <Button onClick={explorer.onClose}>Close</Button>
                            <Button
                                colorScheme="blue"
                                leftIcon={<FolderPlus size={16} />}
                                isDisabled={selected.size === 0}
                                onClick={addToProject.onOpen}
                            >
                                Add {selected.size || ''} to Project Data
                            </Button>
                        </HStack>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            <Modal isOpen={addToProject.isOpen} onClose={addToProject.onClose} size="lg">
                <ModalOverlay />
                <ModalContent>
                    <ModalHeader>Add BossDB channels to Project Data</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                        <VStack spacing={4} align="stretch">
                            <Alert status="info">
                                <AlertIcon />
                                <Text fontSize="sm">
                                    {selected.size} selected channel{selected.size === 1 ? '' : 's'} will be registered
                                    as virtual neuro/bossdb datasets. The channel data remains in BossDB.
                                </Text>
                            </Alert>
                            <FormControl>
                                <FormLabel>Existing project</FormLabel>
                                <Select
                                    placeholder="Choose a project"
                                    value={projectId}
                                    onChange={(event) => setProjectId(event.target.value)}
                                >
                                    {projects.map((project) => (
                                        <option key={project._id} value={project._id}>
                                            {project.name}
                                        </option>
                                    ))}
                                </Select>
                            </FormControl>
                            {projects.length === 0 && (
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
                                addToProject.onClose();
                                explorer.onClose();
                                createProject.onOpen();
                            }}
                        >
                            Create new project
                        </Button>
                        <HStack>
                            <Button onClick={addToProject.onClose}>Cancel</Button>
                            <Button
                                colorScheme="blue"
                                isDisabled={!projectId}
                                isLoading={registering}
                                onClick={() => {
                                    const project = projects.find((candidate) => candidate._id === projectId);
                                    if (project) registerChannels(project);
                                }}
                            >
                                Add to project
                            </Button>
                        </HStack>
                    </ModalFooter>
                </ModalContent>
            </Modal>
            <CreateProjectModal
                isOpen={createProject.isOpen}
                onClose={createProject.onClose}
                initialDatasets={[projectDataset]}
                onCreated={(project) => registerChannels(project)}
            />
        </Box>
    );
}

export default BossDBDetailPage;
