import AppRoutesStyles from '@/AppRoutes.styles';
import BreadcrumbsChakra from '@/components/BreadcrumbsChakra';
import InputDebouncedChakra from '@/components/InputDebouncedChakra';
import { bossDBQueries } from '@/hooks/BossDBQueries';
import { IBossDBCollection } from '@/models/BossDB.model';
import { Box, Text, Skeleton, Card, CardBody } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import BossDBPageListItem from './components/BossDBPageListItem';

function BossDBLoadingSkeleton() {
    return (
        <Card borderRadius={0} mb="1">
            <CardBody p="0">
                <Box display="flex" alignItems="center" py="1" px="6">
                    <Box mr="2" display="flex" justifyContent="center" alignItems="center" minH="100px" minW="100px">
                        <Skeleton height="80px" width="80px" borderRadius="md" />
                    </Box>
                    <Box flexGrow={1} display="flex" justifyContent="center" flexDirection="column">
                        <Skeleton height="20px" width="300px" mb="1" />
                        <Skeleton height="14px" width="200px" mb="1" />
                        <Skeleton height="20px" width="120px" borderRadius="md" />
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

function BossDBPage() {
    const { data, isLoading, isError } = useQuery(bossDBQueries.list());
    const [filteredCollections, setFilteredCollections] = useState<IBossDBCollection[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (!data) {
            setFilteredCollections([]);
            return;
        }

        if (searchTerm === '') {
            setFilteredCollections(data);
        } else {
            setFilteredCollections(
                data.filter(
                    (collection) =>
                        collection.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        collection.blurb.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        collection.species.some((species) =>
                            species.toLowerCase().includes(searchTerm.toLowerCase())
                        ) ||
                        collection.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()))
                )
            );
        }
    }, [searchTerm, data]);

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
                    <BreadcrumbsChakra mt="4" breadcrumbItems={[{ name: 'BossDB' }]} />
                    <Text color="error">
                        There was an error loading BossDB collections, please refresh the page. If the issue persists,
                        please contact the brainlife team.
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
                    <BreadcrumbsChakra mt="4" breadcrumbItems={[{ name: 'BossDB' }]} />
                    <Box w="100%" mt="6">
                        <BossDBLoadingSkeleton />
                        <BossDBLoadingSkeleton />
                        <BossDBLoadingSkeleton />
                        <BossDBLoadingSkeleton />
                    </Box>
                </Box>
            </Box>
        );
    }

    if (data.length === 0) {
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
                    <BreadcrumbsChakra mt="4" breadcrumbItems={[{ name: 'BossDB' }]} />
                    <Text color="warning">No BossDB collections found</Text>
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
                <BreadcrumbsChakra mt="4" breadcrumbItems={[{ name: 'BossDB' }]} />
                <Box mb="20" mt="6">
                    <InputDebouncedChakra
                        mb="4"
                        py="6"
                        placeholder="Search BossDB collections by name, description, species, or tags"
                        onDebouncedChange={setSearchTerm}
                    />
                    {filteredCollections.length === 0 && searchTerm && (
                        <Text color="warning">No collections found matching your search</Text>
                    )}
                    {filteredCollections.map((collection) => (
                        <BossDBPageListItem key={collection.id} {...collection} />
                    ))}
                </Box>
            </Box>
        </Box>
    );
}

export default BossDBPage;
