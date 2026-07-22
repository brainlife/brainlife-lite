import { Accordion, Badge, Box, Button, Card, CardBody, CardHeader, Heading, Text } from '@chakra-ui/react';
import { Edit } from 'lucide-react';
import { Link } from 'react-router-dom';
import { IPublication } from '@models/Publication.model';
import ProjectPublicationReleaseListItem from '@features/ProjectPublication/components/ProjectPublicationReleaseListItem';

function ProjectPublicationsListItem({ _id, name, desc = '', releases = [], removed, tags = [] }: IPublication) {
    return (
        <Card bgColor={removed ? '#fff0ee' : 'white'} variant="outline" borderRadius="sm" mb="4">
            <CardHeader>
                <Box display="flex" justifyContent="space-between">
                    <Heading
                        as={Link}
                        to={_id}
                        w="100%"
                        color={removed ? 'error' : 'primary'}
                        size="md"
                        _hover={{ textDecoration: 'underline' }}
                    >
                        {removed && (
                            <Badge colorScheme="secondary" mr="2" p="2">
                                Removed
                            </Badge>
                        )}
                        {name}
                    </Heading>
                    {!removed && (
                        <Button
                            as={Link}
                            to={`/publications/${_id}/edit`}
                            minW="150px"
                            colorScheme="secondary"
                            size="sm"
                            leftIcon={<Edit size={20} />}
                            ml="2"
                        >
                            Edit Publication
                        </Button>
                    )}
                </Box>
                <Text mb="1" color="muted">
                    {desc}
                </Text>
                <Box mt="1">
                    {tags.map((tag) => (
                        <Badge fontSize="xs" mr="1" mb="1" key={tag} colorScheme="gray">
                            {tag}
                        </Badge>
                    ))}
                </Box>
            </CardHeader>
            <CardBody padding={0}>
                <Box>
                    <Accordion allowMultiple defaultIndex={removed ? [] : [releases.length - 1]}>
                        {releases.length === 0 && (
                            <Text px="5" pb="4" fontSize="sm" color="warning">
                                No releases have been added yet
                            </Text>
                        )}
                        {releases.map((release, index) => (
                            <ProjectPublicationReleaseListItem key={index} {...release} />
                        ))}
                    </Accordion>
                </Box>
            </CardBody>
        </Card>
    );
}

export default ProjectPublicationsListItem;
