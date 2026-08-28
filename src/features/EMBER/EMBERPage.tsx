import BreadcrumbsChakra from '@/components/BreadcrumbsChakra';
import InputDebouncedChakra from '@/components/InputDebouncedChakra';
import { emberQueries } from '@/hooks/emberQueries';
import { IEmberResponse, IEmberDataset } from '@/models/Ember.model';
import { Box, Card, CardBody, Skeleton, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import EMBERPageListItem from './components/EMBERPageListItem';

function EMBERLoadingSkeleton() {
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

function EMBERPage() {
    const { data, isLoading, isError } = useQuery(emberQueries.list());
    const [filteredDatasets, setFilteredDatasets] = useState<IEmberDataset[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    const emberResponse = data as IEmberResponse;

    useEffect(() => {
        if (!emberResponse?.results) {
            setFilteredDatasets([]);
            return;
        }

        if (searchTerm === '') {
            setFilteredDatasets(emberResponse.results);
        } else {
            setFilteredDatasets(
                emberResponse.results.filter(
                    (dataset) =>
                        (dataset.most_recent_published_version?.name || dataset.draft_version?.name || '')
                            .toLowerCase()
                            .includes(searchTerm.toLowerCase()) ||
                        dataset.contact_person.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        dataset.identifier.toLowerCase().includes(searchTerm.toLowerCase())
                )
            );
        }
    }, [searchTerm, emberResponse]);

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
                    <BreadcrumbsChakra mt="4" breadcrumbItems={[{ name: 'EMBER Archive' }]} />
                    <Text color="error">
                        There was an error loading EMBER datasets, please refresh the page. If the issue persists,
                        please contact the brainlife team.
                    </Text>
                </Box>
            </Box>
        );
    }

    if (isLoading || !emberResponse) {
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
                    <BreadcrumbsChakra mt="4" breadcrumbItems={[{ name: 'EMBER Archive' }]} />
                    <Box w="100%" mt="6">
                        <EMBERLoadingSkeleton />
                        <EMBERLoadingSkeleton />
                        <EMBERLoadingSkeleton />
                        <EMBERLoadingSkeleton />
                    </Box>
                </Box>
            </Box>
        );
    }

    if (emberResponse.results.length === 0) {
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
                    <BreadcrumbsChakra mt="4" breadcrumbItems={[{ name: 'EMBER Archive' }]} />
                    <Text color="warning">No EMBER datasets found</Text>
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
                <BreadcrumbsChakra mt="4" breadcrumbItems={[{ name: 'EMBER Archive' }]} />
                <Box mb="20" mt="6">
                    <InputDebouncedChakra
                        mb="4"
                        py="6"
                        placeholder="Search EMBER datasets by name, contact person, or identifier"
                        onDebouncedChange={setSearchTerm}
                    />
                    {filteredDatasets.length === 0 && searchTerm && (
                        <Text color="warning">No datasets found matching your search</Text>
                    )}
                    {filteredDatasets.map((dataset) => (
                        <EMBERPageListItem key={dataset.identifier} {...dataset} />
                    ))}
                </Box>
            </Box>
        </Box>
    );
}

export default EMBERPage;
