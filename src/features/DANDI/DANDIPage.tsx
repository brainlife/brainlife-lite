import BreadcrumbsChakra from '@/components/BreadcrumbsChakra';
import InputDebouncedChakra from '@/components/InputDebouncedChakra';
import { dandiQueries } from '@/hooks/DandiQueries';
import { IDandiResponse, IDandiset } from '@/models/Dandi.model';
import { Box, Card, CardBody, Skeleton, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import DANDIPageListItem from './components/DANDIPageListItem';

function DANDILoadingSkeleton() {
    return (
        <Card borderRadius={0} mb="1">
            <CardBody p="0">
                <Box display="flex" alignItems="center" py="1" px="6">
                    <Box mr="2" display="flex" justifyContent="center" alignItems="center" minH="100px" minW="100px">
                        <Skeleton height="80px" width="80px" borderRadius="full" />
                    </Box>
                    <Box flexGrow={1} display="flex" justifyContent="center" flexDirection="column">
                        <Skeleton height="20px" width="300px" mb="1" />
                        <Skeleton height="14px" width="200px" mb="1" />
                        <Skeleton height="20px" width="80px" borderRadius="md" />
                    </Box>
                    <Box display="flex" flexDirection="column" minWidth="220px" width="220px" ml="2">
                        <Skeleton height="16px" width="180px" mb="2" />
                        <Skeleton height="16px" width="160px" mb="1" />
                        <Skeleton height="16px" width="140px" />
                    </Box>
                </Box>
            </CardBody>
        </Card>
    );
}

function DANDIPage() {
    const { data, isLoading, isError } = useQuery(dandiQueries.detail());
    const [filteredDandisets, setFilteredDandisets] = useState<IDandiset[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    const dandiResponse = data as IDandiResponse;

    useEffect(() => {
        if (!dandiResponse?.results) {
            setFilteredDandisets([]);
            return;
        }

        if (searchTerm === '') {
            setFilteredDandisets(dandiResponse.results);
        } else {
            setFilteredDandisets(
                dandiResponse.results.filter(
                    (dandiset) =>
                        (dandiset.most_recent_published_version?.name || dandiset.draft_version?.name || '')
                            .toLowerCase()
                            .includes(searchTerm.toLowerCase()) ||
                        dandiset.contact_person.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        dandiset.identifier.toLowerCase().includes(searchTerm.toLowerCase())
                )
            );
        }
    }, [searchTerm, dandiResponse]);

    if (isError) {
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
                    <BreadcrumbsChakra mt="4" breadcrumbItems={[{ name: 'DANDI Archive' }]} />
                    <Text color="error">
                        There was an error loading DANDI datasets, please refresh the page. If the issue persists,
                        please contact the brainlife team.
                    </Text>
                </Box>
            </Box>
        );
    }

    if (isLoading || !dandiResponse) {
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
                    <BreadcrumbsChakra mt="4" breadcrumbItems={[{ name: 'DANDI Archive' }]} />
                    <Box w="100%" mt="6">
                        <DANDILoadingSkeleton />
                        <DANDILoadingSkeleton />
                        <DANDILoadingSkeleton />
                        <DANDILoadingSkeleton />
                    </Box>
                </Box>
            </Box>
        );
    }

    if (dandiResponse.results.length === 0) {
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
                    <BreadcrumbsChakra mt="4" breadcrumbItems={[{ name: 'DANDI Archive' }]} />
                    <Text color="warning">No DANDI datasets found</Text>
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
                <BreadcrumbsChakra mt="4" breadcrumbItems={[{ name: 'DANDI Archive' }]} />
                <Box mb="20" mt="6">
                    <InputDebouncedChakra
                        mb="4"
                        py="6"
                        placeholder="Search DANDI datasets by name, contact person, or identifier"
                        onDebouncedChange={setSearchTerm}
                    />
                    {filteredDandisets.length === 0 && searchTerm && (
                        <Text color="warning">No datasets found matching your search</Text>
                    )}
                    {filteredDandisets.map((dandiset) => (
                        <DANDIPageListItem key={dandiset.identifier} {...dandiset} />
                    ))}
                </Box>
            </Box>
        </Box>
    );
}

export default DANDIPage;
