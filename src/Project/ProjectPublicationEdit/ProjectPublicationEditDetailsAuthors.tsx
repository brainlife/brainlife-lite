import { Box, Heading, useToast, Text } from '@chakra-ui/react';
import { MultiValue } from 'chakra-react-select';
import { useParams } from 'react-router-dom';
import useGetPublicationById from '../../hooks/useGetPublicationById';
import { IBrainlifeLiteProfile } from '../../hooks/useGetUserById';
import useUpdatePublicationById from '../../hooks/useUpdatePublicationById';
import { IAutocompleteBaseOption } from '../../components/Autocomplete/Autocomplete';
import AutocompleteSelectUsers from '../../components/Autocomplete/AutocompleteSelectUsers';

function ProjectPublicationEditDetailsAuthors() {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data } = useGetPublicationById(publicationId);
    const { mutate, isPending } = useUpdatePublicationById();

    const handleChange = (newValue: MultiValue<IAutocompleteBaseOption<IBrainlifeLiteProfile>>) => {
        const newIds = newValue.map((user) => user.value.sub?.toString() || '');

        if (newIds.length === 0) {
            toast({
                status: 'error',
                title: 'Publications require at least one author',
                position: 'top-right',
                isClosable: true,
            });
            return;
        }

        mutate(
            { _id: publicationId, authors: newIds },
            {
                onSuccess: () => {
                    toast({
                        title: 'Updated authors',
                        status: 'success',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error updating authors',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
            }
        );
    };

    return (
        <Box>
            <Heading size="md" color="primary.400">
                Authors
            </Heading>
            <Text color="muted" mb="4" fontSize="sm">
                Authors of this publication
            </Text>

            <AutocompleteSelectUsers
                isLoading={isPending}
                selectedOptions={data?.authors || []}
                onChange={handleChange}
            />
        </Box>
    );
}

export default ProjectPublicationEditDetailsAuthors;
