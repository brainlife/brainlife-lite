import { AddIcon } from '@chakra-ui/icons';
import { Accordion, Box, Button, Text, useToast } from '@chakra-ui/react';
import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import useGetPublicationById from '../../hooks/useGetPublicationById';
import useUpdatePublicationById from '../../hooks/useUpdatePublicationById';
import ProjectPublicationEditRelease from './ProjectPublicationEditRelease';

function ProjectPublicationEditReleases() {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data } = useGetPublicationById(publicationId);
    const { mutate, isPending } = useUpdatePublicationById();
    const [indices, setIndices] = useState<number[]>([]);

    const releases = useMemo(() => {
        if (!data?.releases) return [];
        setIndices([data.releases.length - 1]);
        return data.releases;
    }, [data?.releases]);

    const handleAddRelease = () => {
        mutate(
            {
                ...data,
                releases: [
                    ...releases,
                    {
                        name: `Release ${releases.length + 1}`,
                        desc: '',
                        create_date: new Date().toString(),
                        gaarchives: [],
                        removed: false,
                        sets: [],
                    },
                ],
            },
            {
                onSuccess: () => {
                    toast({
                        title: 'Added new release',
                        status: 'success',
                        position: 'top-right',
                        isClosable: true,
                    });
                    setIndices([releases.length - 1]);
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
            }
        );
    };

    return (
        <Box>
            <Box display="flex" justifyContent="flex-end">
                <Button
                    isLoading={isPending}
                    onClick={handleAddRelease}
                    colorScheme="primary"
                    my="4"
                    w="180px"
                    size="md"
                    leftIcon={<AddIcon />}
                >
                    New release
                </Button>
            </Box>
            {releases.length === 0 && (
                <Text color="warning" fontSize="sm">
                    No releases
                </Text>
            )}

            <Accordion onChange={(e) => setIndices(e as number[])} allowMultiple index={indices} w="100%">
                {releases.map((release, index) => (
                    <ProjectPublicationEditRelease
                        key={release?._id}
                        isLatest={index === releases.length - 1}
                        {...release}
                    />
                ))}
            </Accordion>
        </Box>
    );
}

export default ProjectPublicationEditReleases;
