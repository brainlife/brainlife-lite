import { Badge, Box, Card, CardBody, CardFooter, CardHeader, Heading, Text } from '@chakra-ui/react';
import prettyBytes from 'pretty-bytes';
import { useMemo, useRef } from 'react';
import AvatarProfileProjectUserChakra from '@/components/AvatarProfile/AvatarProfileProjectUserChakra';
import DatatypeChakra from '@/components/DatatypeChakra';
import { IGAArchive, IPublication, IPublicationRelease } from '@models/Publication.model';

function ProjectAnalysesModalNewNotebookListItem({
    publication,
    release,
    notebook,
    isSelected = false,
    onSelect,
}: {
    notebook: IGAArchive;
    release?: IPublicationRelease;
    publication?: IPublication;
    isSelected?: boolean;
    onSelect: (notebook: IGAArchive) => void;
}) {
    const ref = useRef(null);

    const formattedCreateDate = useMemo(() => {
        if (!release?.create_date) return undefined;
        return new Date(release.create_date || '').toLocaleDateString();
    }, [release?.create_date]);

    const authors = publication?.authors || [];
    const sets = release?.sets || [];
    return (
        <Card
            border={isSelected ? '1px solid var(--chakra-colors-secondary)' : ''}
            onClick={() => onSelect(notebook)}
            variant="outline"
            my="2"
            borderRadius="sm"
            _hover={{ bgColor: 'hover', cursor: 'pointer' }}
        >
            <CardHeader px="4" pt="4" pb="0">
                <Heading display="inline-block" size="sm">
                    {notebook.notebook}
                </Heading>
                {notebook.name && (
                    <Heading display="inline-block" size="sm" color="muted" ml="2">
                        {notebook.name}
                    </Heading>
                )}
                {publication?.name && (
                    <Heading size="xs" my="1" color="muted">
                        Published in: {publication.name}
                    </Heading>
                )}
            </CardHeader>
            <CardBody py="1" px="4">
                {release?.create_date && (
                    <Badge mr="1" mb="1" colorScheme="primary">
                        Created: {formattedCreateDate}
                    </Badge>
                )}
                <Badge mb="1">{notebook.container}</Badge>
                {sets.length > 0 && (
                    <Box my="2">
                        <Heading size="xs" mb="1">
                            Data in this Notebook
                        </Heading>
                        {(sets || [])
                            .filter((x) => x.datatype?.groupAnalysis)
                            .map(({ _id, datatype, datatype_tags, size }) => (
                                <Box key={_id} display="flex">
                                    <Text fontSize="xs" width="70px" color="muted">
                                        {prettyBytes(size || 0)}
                                    </Text>
                                    <DatatypeChakra
                                        key={_id}
                                        name={datatype?.name || ''}
                                        datatypeTags={datatype_tags || []}
                                        supportsJupyterNotebook={datatype?.groupAnalysis || false}
                                    />
                                </Box>
                            ))}
                    </Box>
                )}
            </CardBody>
            <CardFooter px="4" pb="4" pt="0">
                {authors.length > 0 && (
                    <Box ref={ref}>
                        <Heading size="xs" w="100%">
                            Authors
                        </Heading>
                        <Box>
                            {authors.map((authorId) => (
                                <AvatarProfileProjectUserChakra key={authorId} userId={authorId} containerRef={ref} />
                            ))}
                        </Box>
                    </Box>
                )}
            </CardFooter>
        </Card>
    );
}

export default ProjectAnalysesModalNewNotebookListItem;
