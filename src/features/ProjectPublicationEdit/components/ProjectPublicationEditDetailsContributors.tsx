import AutocompleteSelectUsers from '@/components/AutocompleteChakra/AutocompleteSelectUsersChakra';
import { publicationQueries } from '@/hooks/publicationQueries';
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import { Box, useToast } from '@chakra-ui/react';
import { IAutocompleteBaseOption } from '@components/AutocompleteChakra/AutocompleteChakra.types';
import useUpdatePublicationById from '@hooks/useUpdatePublicationById';
import { useQuery } from '@tanstack/react-query';
import { MultiValue } from 'chakra-react-select';
import { useParams } from 'react-router-dom';

// export type BrainlifeProfileOption = IBrainlifeLiteProfile & { label: string; value:  }

function ProjectPublicationEditDetailsContributors() {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data } = useQuery(publicationQueries.detail(publicationId));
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
            <AutocompleteSelectUsers
                isLoading={isPending}
                selectedOptions={data?.contributors || []}
                onChange={handleChange}
            />
        </Box>
    );
}

export default ProjectPublicationEditDetailsContributors;
