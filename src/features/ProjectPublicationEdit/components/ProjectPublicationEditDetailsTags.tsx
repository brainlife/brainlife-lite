import { Box, Heading, Text, useToast } from '@chakra-ui/react';
import { MultiValue } from 'chakra-react-select';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { IAutocompleteBaseOption } from '@components/Autocomplete/Autocomplete';
import useGetPublicationById from '@hooks/useGetPublicationById';
import useUpdatePublicationById from '@hooks/useUpdatePublicationById';
import ProjectPublicationSelectTags from '@components/ProjectPublicationSelectTags';

function ProjectPublicationDetailsEditTags() {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data: publication } = useGetPublicationById(publicationId);
    const { mutate, isPending } = useUpdatePublicationById();
    const [selectedTags, setSelectedTags] = useState<string[]>([]);

    useEffect(() => {
        if (!publication) return;
        setSelectedTags(publication?.tags || []);
    }, [publication]);

    const handleChange = (newValue: MultiValue<IAutocompleteBaseOption<string>>) => {
        const newTags = newValue.map((tag) => tag.value);
        mutate(
            { _id: publicationId, tags: newTags },
            {
                onSuccess: () => {
                    toast({
                        title: 'Updated tags',
                        status: 'success',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error updating admins',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
            }
        );
    };
    return (
        <Box>
            <Heading size="md" mb="2" color="primary.400">
                Publication Tags
            </Heading>
            <Text mb="2" fontSize="sm" color="muted">
                Add tags to organize your publications, and help others find them.
            </Text>
            <ProjectPublicationSelectTags selectedTags={selectedTags} onChange={handleChange} isLoading={isPending} />
        </Box>
    );
}

export default ProjectPublicationDetailsEditTags;
