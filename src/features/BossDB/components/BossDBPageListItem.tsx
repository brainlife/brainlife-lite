import { IBossDBCollection } from '@/models/BossDB.model';
import { Badge, Box, Card, CardBody, Text, Avatar, HStack, VStack } from '@chakra-ui/react';
import { Link as ChakraLink } from '@chakra-ui/react';
import { Link as ReactRouterLink } from 'react-router-dom';
import { memo } from 'react';

interface BossDBPageListItemProps extends IBossDBCollection {}

function BossDBPageListItem(props: BossDBPageListItemProps) {
    const { id, name, public: isPublic, date, hero, species, blurb, tags, publications, dataTypes, status } = props;

    return (
        <Card borderRadius={0} mb="1" _hover={{ bg: 'gray.50' }}>
            <CardBody p="0">
                <Box display="flex" alignItems="center" py="3" px="6">
                    {/* Hero/Avatar Section */}
                    <Box mr="4" display="flex" justifyContent="center" alignItems="center" minH="100px" minW="100px">
                        {hero ? <Avatar src={hero} size="xl" name={name} /> : <Avatar size="xl" name={name} />}
                    </Box>

                    {/* Main Content Section */}
                    <Box flexGrow={1} display="flex" justifyContent="center" flexDirection="column">
                        <ChakraLink
                            as={ReactRouterLink}
                            to={`/bossdb/${id}`}
                            fontWeight="bold"
                            fontSize="lg"
                            color="blue.600"
                            _hover={{ textDecoration: 'underline' }}
                            mb="1"
                        >
                            {name}
                        </ChakraLink>

                        <Text fontSize="sm" color="gray.600" mb="2" noOfLines={2}>
                            {blurb}
                        </Text>

                        <HStack spacing="2" flexWrap="wrap">
                            <Badge colorScheme={isPublic ? 'green' : 'orange'} size="sm">
                                {isPublic ? 'Public' : 'Private'}
                            </Badge>

                            {species.length > 0 && (
                                <Badge colorScheme="blue" size="sm">
                                    {species.map((s) => (typeof s === 'string' ? s : JSON.stringify(s))).join(', ')}
                                </Badge>
                            )}

                            {tags.slice(0, 2).map((tag, index) => (
                                <Badge key={index} colorScheme="purple" size="sm">
                                    {typeof tag === 'string' ? tag : JSON.stringify(tag)}
                                </Badge>
                            ))}

                            {tags.length > 2 && (
                                <Badge colorScheme="gray" size="sm">
                                    +{tags.length - 2} more
                                </Badge>
                            )}
                        </HStack>
                    </Box>

                    {/* Meta Information Section */}
                    <VStack align="flex-end" spacing="1" minWidth="220px" width="220px" ml="4">
                        <Text fontSize="xs" color="gray.600">
                            Created: {new Date(date).toLocaleDateString()}
                        </Text>

                        {publications.length > 0 && (
                            <Text fontSize="xs" color="gray.600">
                                {publications.length} publication{publications.length > 1 ? 's' : ''}
                            </Text>
                        )}

                        {dataTypes.length > 0 && (
                            <Text fontSize="xs" color="gray.600">
                                {dataTypes.length} data type{dataTypes.length > 1 ? 's' : ''}
                            </Text>
                        )}

                        {status && (
                            <Text fontSize="xs" color="gray.600">
                                Status: {status}
                            </Text>
                        )}
                    </VStack>
                </Box>
            </CardBody>
        </Card>
    );
}

const BossDBPageListItemMemo = memo(BossDBPageListItem);
export default BossDBPageListItemMemo;
