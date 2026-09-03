import { Badge, Box, Card, CardBody, Heading, Text } from '@chakra-ui/react';
import { ICollection } from '@/models/Collection.model';
import { Database, Calendar, LibraryBig } from 'lucide-react';
import { memo, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

function CollectionsPageListItem(collection: ICollection) {
    const { _id, dataset_description, path, stats, create_date, version } = collection;
    const navigate = useNavigate();

    const displayName = dataset_description?.Name || path || `Collection ${_id}`;
    const authors = dataset_description?.Authors?.join(', ');

    const datatypesList = useMemo(() => {
        if (!stats?.datatypes) return [];
        return Object.keys(stats.datatypes);
    }, [stats?.datatypes]);

    const displayedDatatypes = datatypesList.slice(0, 2);
    const remainingDatatypesCount = datatypesList.length - displayedDatatypes.length;

    return (
        <Card borderRadius={0} mb="1">
            <CardBody p="0">
                <Box
                    display="flex"
                    alignItems="center"
                    py="1"
                    px="6"
                    transition="ease-in-out 0.2s"
                    _hover={{
                        bgColor: 'hover',
                        transition: 'ease-in-out 0.2s',
                        cursor: 'pointer',
                    }}
                    onClick={() => {
                        navigate(`/public-datasets/library/${_id}`);
                    }}
                >
                    {/* Icon / Avatar Box */}
                    <Box
                        mr="6"
                        display="flex"
                        justifyContent="center"
                        alignItems="center"
                        minH="5px"
                        minW="50px"
                        borderRadius="50%"
                        bg="gray.100"
                        p="2"
                    >
                        <LibraryBig size={32} color="#0288d1" />
                    </Box>

                    {/* Middle Column */}
                    <Box flexGrow={1} display="flex" justifyContent="center" flexDirection="column">
                        <Heading color="primary" size="sm" mb="1" display="flex" alignItems="center">
                            {displayName}
                        </Heading>
                        <Text fontSize="xs" color="blue.600" fontWeight="semibold" mb="2">
                            Collection {path || _id} {version && `(v${version})`}
                        </Text>
                        {authors && (
                            <Text fontSize="sm" color="muted" noOfLines={2} mb="2">
                                Authors: {authors}
                            </Text>
                        )}
                        {displayedDatatypes.length > 0 && (
                            <Box display="flex" flexWrap="wrap" gap="1">
                                {displayedDatatypes.map((dt) => (
                                    <Badge key={dt} colorScheme="teal" size="sm">
                                        {dt}
                                    </Badge>
                                ))}
                                {remainingDatatypesCount > 0 && (
                                    <Badge colorScheme="gray" size="sm">
                                        +{remainingDatatypesCount} more
                                    </Badge>
                                )}
                            </Box>
                        )}
                    </Box>

                    {/* Right Meta Column */}
                    <Box display="flex" flexDirection="column" color="primary" minWidth="220px" width="220px" ml="2">
                        <Text mt="2" mb="4" display="flex" fontSize="sm">
                            <Database style={{ marginRight: '4px', width: '18px', height: '18px' }} />{' '}
                            {stats?.subjects || 0} subjects ({stats?.sessions || 0} sessions)
                        </Text>
                        {create_date && (
                            <Text display="flex" fontSize="sm" mb="2">
                                <Calendar style={{ marginRight: '4px', width: '18px', height: '18px' }} /> Created:{' '}
                                {new Date(create_date).toLocaleDateString()}
                            </Text>
                        )}
                    </Box>
                </Box>
            </CardBody>
        </Card>
    );
}

const MemoizedCollectionsPageListItem = memo(CollectionsPageListItem);
export default MemoizedCollectionsPageListItem;
