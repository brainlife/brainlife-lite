import { Box, Heading, useToast } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import BLEditableText from '@components/BLEditable/BLEditableText';
import { publicationQueries } from '@/hooks/publicationQueries';
import { useQuery } from '@tanstack/react-query';
import useUpdatePublicationById from '@hooks/useUpdatePublicationById';

function ProjectPublicationEditReleaseDescription({ description, _id }: { description: string; _id: string }) {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data } = useQuery(publicationQueries.detail(publicationId));
    const { mutate, isPending } = useUpdatePublicationById();
    const [releaseDescription, setReleaseDescription] = useState('');

    useEffect(() => {
        setReleaseDescription(description || '');
    }, [description]);

    const handleSaveReleaseDescription = (releaseDescription: string) => {
        const thisReleaseIndex = (data?.releases || []).findIndex((release) => release._id === _id);
        if (thisReleaseIndex < 0) return;

        const newReleases = [...(data?.releases || [])];
        newReleases[thisReleaseIndex] = {
            ...newReleases[thisReleaseIndex],
            desc: releaseDescription,
        };

        mutate(
            {
                _id: publicationId,
                releases: newReleases,
            },
            {
                onSuccess: () => {
                    toast({
                        title: 'Updated release description',
                        status: 'success',
                        position: 'top-right',
                        isClosable: true,
                    });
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
        <Box height="100%" mb="4">
            <Heading size="sm" mb="2" color="primary.400">
                Release Description
            </Heading>

            <BLEditableText
                valueToEdit={releaseDescription}
                onChange={(val) => setReleaseDescription(val)}
                onSave={handleSaveReleaseDescription}
                previewProps={{
                    height: '100%',
                    whiteSpace: 'break-spaces',
                }}
                isLoading={isPending}
                isTextArea
                placeholder="No description"
            />
        </Box>
    );
}

export default ProjectPublicationEditReleaseDescription;
