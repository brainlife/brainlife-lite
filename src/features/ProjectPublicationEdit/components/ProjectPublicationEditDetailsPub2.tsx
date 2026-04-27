import { Box, Button, Text, useToast } from '@chakra-ui/react';
import Pub2FieldsEditor from '@features/ProjectPublication/components/Pub2FieldsEditor';
import useGetPublicationById from '@hooks/useGetPublicationById';
import useUpdatePublicationById from '@hooks/useUpdatePublicationById';
import { IPublication } from '@models/Publication.model';
import { AxiosError } from 'axios';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

function ProjectPublicationEditDetailsPub2() {
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data } = useGetPublicationById(publicationId);
    const { mutate, isPending } = useUpdatePublicationById();
    const toast = useToast();

    const [slugError, setSlugError] = useState<string | null>(null);
    const [publication, setPublication] = useState<IPublication>({});

    useEffect(() => {
        if (!data) return;
        setPublication(data);
        setSlugError(null);
    }, [data]);

    const handleSave = () => {
        if (!publicationId) return;

        mutate(
            {
                _id: publicationId,
                slug: publication.slug || '',
                bannerImage: publication.bannerImage || '',
                heroGradient: publication.heroGradient || 'ocean',
                groups: publication.groups || [],
            },
            {
                onSuccess: () => {
                    setSlugError(null);
                    toast({
                        title: 'Updated pub2 fields',
                        status: 'success',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onError: (error) => {
                    const err = error as AxiosError<{ message?: string }>;
                    if (err.response?.status === 409) {
                        setSlugError(err.response.data?.message || 'That custom URL is already taken.');
                    }
                    toast({
                        title: 'Failed to update pub2 fields',
                        description: err.response?.data?.message,
                        status: 'error',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
            }
        );
    };

    return (
        <Box>
            <Text mb={2} fontSize="sm" color="muted">
                Configure pub2/pubform2-specific fields in the same publication.
            </Text>
            <Pub2FieldsEditor
                publication={publication}
                onPublicationChange={setPublication}
                slugError={slugError}
                onClearSlugError={() => setSlugError(null)}
            />
            <Box mt={4} display="flex" justifyContent="flex-end">
                <Button colorScheme="primary" onClick={handleSave} isLoading={isPending}>
                    Save Pub2 Fields
                </Button>
            </Box>
        </Box>
    );
}

export default ProjectPublicationEditDetailsPub2;
