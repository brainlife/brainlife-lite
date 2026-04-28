import { Box, useToast } from '@chakra-ui/react';
import { MultiValue } from 'chakra-react-select';
import { useParams } from 'react-router-dom';
import useGetPublicationById from '@hooks/useGetPublicationById';
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import useUpdatePublicationById from '@hooks/useUpdatePublicationById';
import { IAutocompleteBaseOption } from '@/components/AutocompleteChakra/AutocompleteChakra.types';
import AutocompleteSelectUsers from '@/components/AutocompleteChakra/AutocompleteSelectUsersChakra';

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

    // The publication API is called with deref_contacts=true, so contributors
    // may be returned as populated user objects ({ sub, fullname, email, ... })
    // instead of sub-ID strings. Normalize back to sub-ID strings so the
    // autocomplete can match against the loaded user list.
    const selectedContributorIds = ((data?.contributors as unknown as Array<string | { sub?: string | number }>) || [])
        .map((c) => (typeof c === 'string' ? c : c?.sub?.toString() || ''))
        .filter(Boolean);

    return (
        <Box>
            <AutocompleteSelectUsers
                isLoading={isPending}
                selectedOptions={selectedContributorIds}
                onChange={handleChange}
            />
        </Box>
    );
}

export default ProjectPublicationEditDetailsContributors;
