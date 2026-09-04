import AppRoutesStyles from '@/AppRoutes.styles';
import BreadcrumbsChakra from '@/components/BreadcrumbsChakra';
import { bossDBQueries } from '@/hooks/bossDBQueries';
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
    Select,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    useDisclosure,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useState } from 'react';
import axios from 'axios';
import CopyDatasetsToProjectButton from '@/components/CopyDatasetsToProjectButton';
import { useRegisterVirtualDatasets } from '@/hooks/useRegisterVirtualDatasets';
import { resolveBossDBCollectionName } from './BossDB.helpers';
import { enqueueSnackbar } from 'notistack';

interface BossDBChannel {
    name: string;
    type?: string;
    datatype?: string;
}

function BossDBDetailPage() {
    const { id } = useParams<{ id: string }>();
    const { data: rawData, isLoading, isError } = useQuery(bossDBQueries.detail(id!));
    const explorer = useDisclosure();
    const [experiments, setExperiments] = useState<string[]>([]);
    const [experiment, setExperiment] = useState('');
    const [channels, setChannels] = useState<BossDBChannel[]>([]);
    const [selectedChannels, setSelectedChannels] = useState<Set<string>>(new Set());
    const [loadingAssets, setLoadingAssets] = useState(false);
    const registerVirtualDatasets = useRegisterVirtualDatasets();

    // Ensure we have a single collection, not an array
    const data = Array.isArray(rawData) ? rawData[0] : rawData;

    const openExplorer = async () => {
        if (!data) return;
        explorer.onOpen();
        setLoadingAssets(true);
        setExperiment('');
        setChannels([]);
        setSelectedChannels(new Set());
        try {
            const collection = resolveBossDBCollectionName(data);
            const response = await axios.get<{ experiments: string[] }>(
                `https://api.bossdb.io/v1/collection/${encodeURIComponent(collection)}/experiment/`
            );
            setExperiments(response.data.experiments || []);
        } catch {
            enqueueSnackbar('Unable to load BossDB experiments', { variant: 'error' });
        } finally {
            setLoadingAssets(false);
        }
    };

    const loadChannels = async (name: string) => {
        if (!data || !name) return;
        setExperiment(name);
        setSelectedChannels(new Set());
        setLoadingAssets(true);
        try {
            const collection = resolveBossDBCollectionName(data);
            const base = `https://api.bossdb.io/v1/collection/${encodeURIComponent(collection)}/experiment/${encodeURIComponent(name)}`;
            const response = await axios.get<{ channels: string[] }>(`${base}/channel/`);
            const details = await Promise.all(
                (response.data.channels || []).map((channel) =>
                    axios
                        .get<BossDBChannel>(`${base}/channel/${encodeURIComponent(channel)}/`)
                        .then((item) => item.data)
                )
            );
            setChannels(details);
        } catch {
            enqueueSnackbar('Unable to load BossDB channels', { variant: 'error' });
        } finally {
            setLoadingAssets(false);
        }
    };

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
                                    <Button colorScheme="blue" onClick={openExplorer}>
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
                            <HStack justify="space-between" align="end">
                                <Box>
                                    <Text fontSize="sm" mb={1} fontWeight="medium">
                                        Experiment
                                    </Text>
                                    <Select
                                        placeholder="Choose an experiment"
                                        value={experiment}
                                        onChange={(event) => loadChannels(event.target.value)}
                                        width="300px"
                                        size="sm"
                                    >
                                        {experiments.map((name) => (
                                            <option key={name}>{name}</option>
                                        ))}
                                    </Select>
                                </Box>
                                <Text fontSize="sm" color="gray.600">
                                    {selectedChannels.size} selected
                                </Text>
                            </HStack>
                            {experiment && channels.length > 0 && (
                                <Checkbox
                                    isChecked={channels.every((channel) => selectedChannels.has(channel.name))}
                                    onChange={(event) =>
                                        setSelectedChannels(
                                            event.target.checked
                                                ? new Set(channels.map((item) => item.name))
                                                : new Set()
                                        )
                                    }
                                >
                                    Select all channels
                                </Checkbox>
                            )}
                            {loadingAssets ? (
                                <Skeleton height="320px" />
                            ) : (
                                <Box maxH="430px" overflowY="auto" borderWidth="1px">
                                    <Table size="sm">
                                        <Thead>
                                            <Tr>
                                                <Th width="44px" />
                                                <Th>Channel</Th>
                                                <Th>Type</Th>
                                                <Th>Datatype</Th>
                                            </Tr>
                                        </Thead>
                                        <Tbody>
                                            {channels.map((channel) => (
                                                <Tr key={channel.name}>
                                                    <Td>
                                                        <Checkbox
                                                            isChecked={selectedChannels.has(channel.name)}
                                                            onChange={() =>
                                                                setSelectedChannels((current) => {
                                                                    const next = new Set(current);
                                                                    next.has(channel.name)
                                                                        ? next.delete(channel.name)
                                                                        : next.add(channel.name);
                                                                    return next;
                                                                })
                                                            }
                                                        />
                                                    </Td>
                                                    <Td>{channel.name}</Td>
                                                    <Td>{channel.type || '—'}</Td>
                                                    <Td>{channel.datatype || '—'}</Td>
                                                </Tr>
                                            ))}
                                        </Tbody>
                                    </Table>
                                </Box>
                            )}
                        </VStack>
                    </ModalBody>
                    <ModalFooter gap={2}>
                        <Button onClick={explorer.onClose}>Close</Button>
                        {data && experiment && selectedChannels.size > 0 && (
                            <CopyDatasetsToProjectButton
                                datasetIds={[...selectedChannels]}
                                contained
                                disabled={registerVirtualDatasets.isPending}
                                pending={registerVirtualDatasets.isPending}
                                onCopyToProject={async ({ projectToCopyTo, datasetIds }) => {
                                    const result = await registerVirtualDatasets.mutateAsync({
                                        provider: 'bossdb',
                                        project: projectToCopyTo,
                                        collection: resolveBossDBCollectionName(data),
                                        experiment,
                                        channelIds: datasetIds,
                                    });
                                    enqueueSnackbar(
                                        `${result.count} BossDB channel${result.count === 1 ? '' : 's'} available in Project Data`,
                                        { variant: 'success' }
                                    );
                                    explorer.onClose();
                                }}
                            >
                                Add {selectedChannels.size} to project
                            </CopyDatasetsToProjectButton>
                        )}
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </Box>
    );
}

export default BossDBDetailPage;
