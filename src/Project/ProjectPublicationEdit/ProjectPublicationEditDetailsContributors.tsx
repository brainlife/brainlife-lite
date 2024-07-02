import { Box, Heading, useToast, Text } from '@chakra-ui/react';
import { MultiValue } from 'chakra-react-select';
import { useParams } from 'react-router-dom';
import useGetPublicationById from '../../hooks/useGetPublicationById';
import { IBrainlifeLiteProfile } from '../../hooks/useGetUserById';
import useUpdatePublicationById from '../../hooks/useUpdatePublicationById';
import { IAutocompleteBaseOption } from '../../components/Autocomplete/Autocomplete';
import AutocompleteSelectUsers from '../../components/Autocomplete/AutocompleteSelectUsers';

// export type BrainlifeProfileOption = IBrainlifeLiteProfile & { label: string; value:  }

function ProjectPublicationEditDetailsContributors() {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data } = useGetPublicationById(publicationId);
    const { mutate, isPending } = useUpdatePublicationById();

    const handleChange = (newValue: MultiValue<IAutocompleteBaseOption<IBrainlifeLiteProfile>>) => {
        const newIds = newValue.map((user) => user.value.sub?.toString() || '');
        mutate(
            { _id: publicationId, contributors: newIds },
            {
                onSuccess: () => {
                    toast({
                        title: 'Updated contributors',
                        status: 'success',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error updating contributors',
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
                Contributors
            </Heading>
            <Text color="muted" mb="4" fontSize="sm">
                Contributors of this publication
            </Text>

            <AutocompleteSelectUsers
                isLoading={isPending}
                selectedOptions={data?.contributors || []}
                onChange={handleChange}
            />
        </Box>
    );
}

export default ProjectPublicationEditDetailsContributors;
