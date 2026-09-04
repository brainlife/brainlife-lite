import AppRoutesStyles from '@/AppRoutes.styles';
import BreadcrumbsChakra from '@/components/BreadcrumbsChakra';
import { emberQueries } from '@/hooks/emberQueries';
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
    useDisclosure,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import emberLogo from './img/ember-logo-BRFrWvat.png';
import { useState } from 'react';
import axios from 'axios';
import CopyDatasetsToProjectButton from '@/components/CopyDatasetsToProjectButton';
import { useRegisterVirtualDatasets } from '@/hooks/useRegisterVirtualDatasets';
import { enqueueSnackbar } from 'notistack';

interface EmberAsset {
    asset_id?: string;
    identifier?: string;
    path: string;
    size?: number;
}

function EMBERDetailPage() {
    const { id: identifier } = useParams<{ id: string }>();
    const { data: rawData, isLoading, isError } = useQuery(emberQueries.detail(identifier!));
    const explorer = useDisclosure();
    const [assets, setAssets] = useState<EmberAsset[]>([]);
    const [selectedAssets, setSelectedAssets] = useState<Set<string>>(new Set());
    const [loadingAssets, setLoadingAssets] = useState(false);
    const registerVirtualDatasets = useRegisterVirtualDatasets();

    // Ensure we have a single dataset, not the response object
    const data = rawData && 'results' in rawData ? null : rawData;

    const loadAssets = async () => {
        const version = data?.most_recent_published_version?.version || data?.draft_version?.version;
        if (!identifier || !version) return;
        explorer.onOpen();
        setLoadingAssets(true);
        setSelectedAssets(new Set());
        try {
            const loaded: EmberAsset[] = [];
            let next: string | null =
                `https://api-dandi.emberarchive.org/api/dandisets/${encodeURIComponent(identifier)}/versions/${encodeURIComponent(version)}/assets/?page_size=1000`;
            while (next) {
                const response: { data: { results: EmberAsset[]; next: string | null } } = await axios.get(next);
                loaded.push(...response.data.results);
                next = response.data.next;
            }
            setAssets(loaded);
        } catch {
            enqueueSnackbar('Unable to load EMBER assets', { variant: 'error' });
        } finally {
            setLoadingAssets(false);
        }
    };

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
                                    <Button colorScheme="blue" onClick={loadAssets}>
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
            <Modal isOpen={explorer.isOpen} onClose={explorer.onClose} size="6xl">
                <ModalOverlay />
                <ModalContent maxW="1000px" width="calc(100vw - 48px)">
                    <ModalHeader>Explore Assets</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                        <VStack align="stretch" spacing={4}>
                            <HStack justify="space-between" p={2} bg="gray.50" borderRadius="md">
                                <Checkbox
                                    isChecked={
                                        assets.some((asset) => asset.path.toLowerCase().endsWith('.nwb')) &&
                                        assets
                                            .filter((asset) => asset.path.toLowerCase().endsWith('.nwb'))
                                            .every((asset) =>
                                                selectedAssets.has(asset.asset_id || asset.identifier || '')
                                            )
                                    }
                                    onChange={(event) =>
                                        setSelectedAssets(
                                            event.target.checked
                                                ? new Set(
                                                      assets
                                                          .filter((asset) => asset.path.toLowerCase().endsWith('.nwb'))
                                                          .map((asset) => asset.asset_id || asset.identifier || '')
                                                          .filter(Boolean)
                                                  )
                                                : new Set()
                                        )
                                    }
                                >
                                    Select all NWB assets
                                </Checkbox>
                                <Text fontSize="sm" color="gray.600">
                                    {selectedAssets.size} selected
                                </Text>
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
                                                const assetId = asset.asset_id || asset.identifier || '';
                                                const selectable =
                                                    Boolean(assetId) && asset.path.toLowerCase().endsWith('.nwb');
                                                const subject = asset.path.match(/(?:^|\/)sub-([^/_]+)/)?.[1] || '—';
                                                const session = asset.path.match(/(?:^|[_/])ses-([^_/]+)/)?.[1] || '—';
                                                return (
                                                    <Tr key={assetId || asset.path} opacity={selectable ? 1 : 0.55}>
                                                        <Td>
                                                            <Checkbox
                                                                isDisabled={!selectable}
                                                                isChecked={selectedAssets.has(assetId)}
                                                                onChange={() =>
                                                                    setSelectedAssets((current) => {
                                                                        const next = new Set(current);
                                                                        next.has(assetId)
                                                                            ? next.delete(assetId)
                                                                            : next.add(assetId);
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
                                                                {asset.path.split('/').pop()}
                                                            </Text>
                                                        </Td>
                                                        <Td>
                                                            <Badge>{asset.path.split('.').pop()?.toUpperCase()}</Badge>
                                                        </Td>
                                                    </Tr>
                                                );
                                            })}
                                        </Tbody>
                                    </Table>
                                </Box>
                            )}
                        </VStack>
                    </ModalBody>
                    <ModalFooter gap={2}>
                        <Button onClick={explorer.onClose}>Close</Button>
                        {data && displayVersion?.version && selectedAssets.size > 0 && (
                            <CopyDatasetsToProjectButton
                                datasetIds={[...selectedAssets]}
                                contained
                                disabled={registerVirtualDatasets.isPending}
                                pending={registerVirtualDatasets.isPending}
                                onCopyToProject={async ({ projectToCopyTo, datasetIds }) => {
                                    const result = await registerVirtualDatasets.mutateAsync({
                                        provider: 'ember',
                                        project: projectToCopyTo,
                                        dandiset: data.identifier,
                                        version: displayVersion.version,
                                        assetIds: datasetIds,
                                    });
                                    enqueueSnackbar(
                                        `${result.count} EMBER asset${result.count === 1 ? '' : 's'} available in Project Data`,
                                        { variant: 'success' }
                                    );
                                    explorer.onClose();
                                }}
                            >
                                Add {selectedAssets.size} to project
                            </CopyDatasetsToProjectButton>
                        )}
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </Box>
    );
}

export default EMBERDetailPage;
