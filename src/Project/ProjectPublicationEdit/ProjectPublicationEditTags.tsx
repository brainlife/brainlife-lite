import { Box, Heading, Skeleton, Text, useToast } from '@chakra-ui/react';
import { ActionMeta, MultiValue } from 'chakra-react-select';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { IAutocompleteBaseOption } from '../../components/Autocomplete';
import AutocompleteCreatable from '../../components/AutocompleteCreatable';
import useGetPublicationById from '../../hooks/useGetPublicationById';
import useGetPublications from '../../hooks/useGetPublications';
import useUpdatePublicationById from '../../hooks/useUpdatePublicationById';

function ProjectPublicationEditTags() {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data: publication } = useGetPublicationById(publicationId);
    const { data, isLoading, isError } = useGetPublications();
    const { mutate, isPending } = useUpdatePublicationById();
    const [selectedTags, setSelectedTags] = useState<IAutocompleteBaseOption<string>[]>([]);

    const allTags = useMemo(() => {
        return (data?.pubs || [])
            .reduce((acc, curr) => {
                return [...acc, ...(curr?.tags || [])];
            }, [] as string[])
            .map((tag) => ({
                label: tag,
                value: tag,
            }));
    }, [data]);

    useEffect(() => {
        if (!publication) return;
        const selectedTags = (publication?.tags || []).map((tag) => ({
            label: tag,
            value: tag,
        }));
        setSelectedTags(selectedTags);
    }, [publication]);

    if (isLoading) {
        return <Skeleton h="80px" />;
    }

    if (isError) {
        return <Text color="error">There was an error, please try again later</Text>;
    }

    const handleChange = (
        newValue: MultiValue<IAutocompleteBaseOption<string>>,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        _actionMeta: ActionMeta<IAutocompleteBaseOption<string>>
    ) => {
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
            <AutocompleteCreatable
                noOptionsMessage="No tags found. Start typing to create a new one."
                isLoading={isPending}
                onChange={handleChange}
                options={allTags}
                placeholder="add tags..."
                selectedOptions={selectedTags}
            />
        </Box>
    );
}

export default ProjectPublicationEditTags;
