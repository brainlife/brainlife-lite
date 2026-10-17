import { Box, useToast } from '@chakra-ui/react';
import { IAutocompleteBaseOption } from '@components/AutocompleteChakra/AutocompleteChakra.types';
import AutocompleteSelectUsers from '@/components/AutocompleteChakra/AutocompleteSelectUsersChakra';
import { publicationQueries } from '@/hooks/publicationQueries';
import { useQuery } from '@tanstack/react-query';
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import useUpdatePublicationById from '@hooks/useUpdatePublicationById';
import { MultiValue } from 'chakra-react-select';
import { useParams } from 'react-router-dom';

function ProjectPublicationEditDetailsAuthors() {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data } = useQuery(publicationQueries.detail(publicationId));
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
            <AutocompleteSelectUsers
                isLoading={isPending}
                selectedOptions={data?.authors || []}
                onChange={handleChange}
            />
        </Box>
    );
}

export default ProjectPublicationEditDetailsAuthors;
