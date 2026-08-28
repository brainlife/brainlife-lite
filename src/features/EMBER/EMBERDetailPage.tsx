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
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import emberLogo from './img/ember-logo-BRFrWvat.png';

function EMBERDetailPage() {
    const { id: identifier } = useParams<{ id: string }>();
    const { data: rawData, isLoading, isError } = useQuery(emberQueries.detail(identifier!));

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
        </Box>
    );
}

export default EMBERDetailPage;
