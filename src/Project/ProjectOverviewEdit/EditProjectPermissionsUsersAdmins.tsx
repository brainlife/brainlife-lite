import { Box, useToast } from '@chakra-ui/react';
import { MultiValue } from 'chakra-react-select';
import { useParams } from 'react-router-dom';
import useGetProjectById from '../../hooks/useGetProjectById';
import { IBrainlifeLiteProfile } from '../../hooks/useGetUserById';
import useProjectPrivileges from '../../hooks/useProjectPrivileges';
import useUpdateProjectById from '../../hooks/useUpdateProjectById';
import AutocompleteSelectUsers from '../../components/Autocomplete/AutocompleteSelectUsers';
import { IAutocompleteBaseOption } from '../../components/Autocomplete/Autocomplete';

// export type BrainlifeProfileOption = IBrainlifeLiteProfile & { label: string; value:  }

function EditProjectPermissionsUsersAdmins() {
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate, isPending } = useUpdateProjectById();
    const { isAdmin } = useProjectPrivileges(projectId);

    const handleChange = (newValue: MultiValue<IAutocompleteBaseOption<IBrainlifeLiteProfile>>) => {
        const newIds = newValue.map((user) => user.value.sub?.toString() || '');

        const projectOwner = data?.user_id;
        if (!projectOwner) return;

        // error condition
        if (!newIds.includes(projectOwner)) {
            toast({
                title: 'The project owner cannot be removed as an admin',
                status: 'error',
                position: 'top-right',
                isClosable: true,
            });
            return;
        }

        // error condition
        if (newIds.length === 0) {
            toast({
                title: 'A project must have at least one admin',
                status: 'error',
                position: 'top-right',
                isClosable: true,
            });
            return;
        }

        mutate(
            { _id: projectId, admins: newIds },
            {
                onSuccess: () => {
                    toast({
                        title: 'Updated admins',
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
        <Box mb="0">
            <AutocompleteSelectUsers
                isLoading={isPending}
                isDisabled={isPending || !isAdmin}
                selectedOptions={data?.admins || []}
                onChange={handleChange}
            />
        </Box>
    );
}

export default EditProjectPermissionsUsersAdmins;
