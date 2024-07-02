import { Box, useToast } from '@chakra-ui/react';
import { MultiValue } from 'chakra-react-select';
import { useParams } from 'react-router-dom';
import useGetProjectById from '../../hooks/useGetProjectById';
import { IBrainlifeLiteProfile } from '../../hooks/useGetUserById';
import useProjectPrivileges from '../../hooks/useProjectPrivileges';
import useUpdateProjectById from '../../hooks/useUpdateProjectById';
import { IAutocompleteBaseOption } from '../../components/Autocomplete/Autocomplete';
import AutocompleteSelectUsers from '../../components/Autocomplete/AutocompleteSelectUsers';

// export type BrainlifeProfileOption = IBrainlifeLiteProfile & { label: string; value:  }

function EditProjectPermissionsUsersGuests() {
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate, isPending } = useUpdateProjectById();
    const { isAdmin } = useProjectPrivileges(projectId);

    const handleChange = (newValue: MultiValue<IAutocompleteBaseOption<IBrainlifeLiteProfile>>) => {
        const newIds = newValue.map((user) => user.value.sub?.toString() || '');
        mutate(
            { _id: projectId, guests: newIds },
            {
                onSuccess: () => {
                    toast({
                        title: 'Updated guests',
                        status: 'success',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error updating guests',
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
                isDisabled={isPending || !isAdmin}
                selectedOptions={data?.guests || []}
                onChange={handleChange}
            />
        </Box>
    );
}

export default EditProjectPermissionsUsersGuests;
