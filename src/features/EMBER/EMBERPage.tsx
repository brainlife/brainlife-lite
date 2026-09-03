import BreadcrumbsChakra from '@/components/BreadcrumbsChakra';
import InputDebouncedChakra from '@/components/InputDebouncedChakra';
import { emberQueries } from '@/hooks/emberQueries';
import { IEmberResponse, IEmberDataset } from '@/models/Ember.model';
import { Box, Card, CardBody, Skeleton, Text, HStack, Select, Button } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState, useMemo } from 'react';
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

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(20);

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
        // Reset to first page when search changes
        setCurrentPage(1);
    }, [searchTerm, emberResponse]);

    // Calculate pagination
    const { paginatedDatasets, totalPages, totalItems } = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        return {
            paginatedDatasets: filteredDatasets.slice(startIndex, endIndex),
            totalPages: Math.ceil(filteredDatasets.length / itemsPerPage),
            totalItems: filteredDatasets.length,
        };
    }, [filteredDatasets, currentPage, itemsPerPage]);

    // Pagination handlers
    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        // Scroll to top when page changes
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleItemsPerPageChange = (newItemsPerPage: number) => {
        setItemsPerPage(newItemsPerPage);
        setCurrentPage(1); // Reset to first page when changing page size
    };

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

                    {/* Results Summary and Controls */}
                    <HStack justify="space-between" mb="4" flexWrap="wrap">
                        <Text color="muted" fontSize="sm">
                            {totalItems > 0 && (
                                <>
                                    Showing {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)}-
                                    {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} datasets
                                    {searchTerm && ` matching "${searchTerm}"`}
                                </>
                            )}
                        </Text>
                        <HStack>
                            <Text fontSize="sm">Items per page:</Text>
                            <Select
                                size="sm"
                                value={itemsPerPage}
                                onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
                                w="80px"
                            >
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                                <option value={100}>100</option>
                            </Select>
                        </HStack>
                    </HStack>

                    {/* No Results Message */}
                    {filteredDatasets.length === 0 && searchTerm && (
                        <Text color="warning">No datasets found matching your search</Text>
                    )}

                    {/* Results List */}
                    {paginatedDatasets.map((dataset) => (
                        <EMBERPageListItem key={dataset.identifier} {...dataset} />
                    ))}

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <Box mt="6" display="flex" justifyContent="center">
                            <HStack spacing="2">
                                <Button
                                    size="sm"
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    isDisabled={currentPage === 1}
                                >
                                    Previous
                                </Button>

                                {/* Page Numbers */}
                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                    let pageNum;
                                    if (totalPages <= 5) {
                                        pageNum = i + 1;
                                    } else if (currentPage <= 3) {
                                        pageNum = i + 1;
                                    } else if (currentPage > totalPages - 3) {
                                        pageNum = totalPages - 4 + i;
                                    } else {
                                        pageNum = currentPage - 2 + i;
                                    }

                                    return (
                                        <Button
                                            key={pageNum}
                                            size="sm"
                                            variant={currentPage === pageNum ? 'solid' : 'outline'}
                                            onClick={() => handlePageChange(pageNum)}
                                        >
                                            {pageNum}
                                        </Button>
                                    );
                                })}

                                <Button
                                    size="sm"
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    isDisabled={currentPage === totalPages}
                                >
                                    Next
                                </Button>
                            </HStack>
                        </Box>
                    )}
                </Box>
            </Box>
        </Box>
    );
}

export default EMBERPage;
