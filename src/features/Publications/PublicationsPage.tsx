import useGetPublications from '@/hooks/useGetPublications';
import { Badge, Box, Card, CardBody, CardHeader, Heading, Skeleton, Stack, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';

function PublicationsPage() {
    const { data, isLoading, isError } = useGetPublications();

    if (isLoading) {
        return (
            <Stack spacing="4" p="4">
                <Skeleton h="88px" />
                <Skeleton h="88px" />
                <Skeleton h="88px" />
            </Stack>
        );
    }

    if (isError) {
        return (
            <Box p="4">
                <Text color="error">There was an error loading publications. Please try again.</Text>
            </Box>
        );
    }

    const publications = [...(data?.pubs || [])].sort((a, b) => {
        const left = new Date(a.create_date || '').valueOf();
        const right = new Date(b.create_date || '').valueOf();
        return right - left;
    });

    return (
        <Box p="4" pb="10">
            <Heading size="md" mb="4" color="primary.400">
                Publications
            </Heading>
            {!publications.length && <Text color="muted">No publications found.</Text>}
            {publications.map((publication) => {
                const publicationRouteParam = publication.slug || publication._id;
                if (!publicationRouteParam) return null;

                return (
                    <Card key={publication._id || publicationRouteParam} variant="outline" mb="3" borderRadius="md">
                        <CardHeader pb="2">
                            <Heading
                                as={RouterLink}
                                to={`/publications/${publicationRouteParam}`}
                                size="sm"
                                color="primary"
                                _hover={{ textDecoration: 'underline' }}
                            >
                                {publication.name || 'Untitled Publication'}
                            </Heading>
                        </CardHeader>
                        <CardBody pt="0">
                            {!!publication.desc && (
                                <Text color="muted" noOfLines={2} mb="2">
                                    {publication.desc}
                                </Text>
                            )}
                            <Box>
                                {(publication.tags || []).slice(0, 6).map((tag) => (
                                    <Badge key={`${publicationRouteParam}-${tag}`} mr="1" mb="1" colorScheme="gray">
                                        {tag}
                                    </Badge>
                                ))}
                            </Box>
                        </CardBody>
                    </Card>
                );
            })}
        </Box>
    );
}

export default PublicationsPage;
