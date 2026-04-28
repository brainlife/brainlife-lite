import { Box, useToast } from '@chakra-ui/react';
import { IAutocompleteBaseOption } from '@components/Autocomplete/Autocomplete';
import AutocompleteSelectUsers from '@/components/AutocompleteChakra/AutocompleteSelectUsersChakra';
import useGetPublicationById from '@hooks/useGetPublicationById';
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import useUpdatePublicationById from '@hooks/useUpdatePublicationById';
import { MultiValue } from 'chakra-react-select';
import { useParams } from 'react-router-dom';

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

    // The publication API is called with deref_contacts=true, so authors may be
    // returned as populated user objects ({ sub, fullname, email, ... }) instead
    // of sub-ID strings. Normalize back to sub-ID strings so the autocomplete
    // can match against the loaded user list.
    const selectedAuthorIds = ((data?.authors as unknown as Array<string | { sub?: string | number }>) || [])
        .map((a) => (typeof a === 'string' ? a : a?.sub?.toString() || ''))
        .filter(Boolean);

    return (
        <Box>
            <AutocompleteSelectUsers
                isLoading={isPending}
                selectedOptions={selectedAuthorIds}
                onChange={handleChange}
            />
        </Box>
    );
}

export default ProjectPublicationEditDetailsAuthors;
