import { Box, Tr, Td, useToast, Heading, Text, IconButton } from '@chakra-ui/react';
import { MultiValue } from 'chakra-react-select';
import { useParams } from 'react-router-dom';
import useGetProjectById from '@hooks/useGetProjectById';
import { IBrainlifeLiteProfile } from '@hooks/useGetUserById';
import useProjectPrivileges from '@hooks/useProjectPrivileges';
import useUpdateProjectById from '@hooks/useUpdateProjectById';
import AutocompleteSelectUsers from '@components/Autocomplete/AutocompleteSelectUsers';
import { IAutocompleteBaseOption } from '@/components/Autocomplete/Autocomplete.types';
import EditProjectPermissionsUsersCellAllowed from './EditProjectPermissionsUsersCellAllowed';
import useGetUsersById from '@/hooks/useGetUsersById';
import { XIcon } from 'lucide-react';

// export type BrainlifeProfileOption = IBrainlifeLiteProfile & { label: string; value:  }

function EditProjectPermissionsUsersAdmins() {
    const { data: allUsers, isLoading: getAllUsersIsLoading, isError: getAllUsersIsError } = useGetUsersById([], true);
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate, isPending } = useUpdateProjectById();
    const { isAdmin } = useProjectPrivileges(projectId);

    const handleAddUser = (newValue: MultiValue<IAutocompleteBaseOption<IBrainlifeLiteProfile>>) => {
        const currentIds = new Set<string>();
        data?.admins.forEach((id) => currentIds.add(id));
        newValue.forEach((user) => currentIds.add(user.value.sub?.toString() || ''));
        const projectOwner = data?.user_id;
        if (!projectOwner) return;

        const newIds = Array.from(currentIds);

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

    const handleRemoveUser = (user: IBrainlifeLiteProfile) => {
        const update = [...(data?.admins || []).filter((id) => id !== user.sub?.toString())];

        // error condition
        if (update.length === 0) {
            toast({
                title: 'A project must have at least one admin',
                status: 'error',
                position: 'top-right',
                isClosable: true,
            });
            return;
        }

        mutate(
            { _id: projectId, admins: update },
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
        <>
            <Tr borderTop="2px solid" borderColor="lightgray">
                <Td>
                    <Box>
                        <Heading mr="2" mb="2" size="xs">
                            Admins ({data?.admins.length || 0})
                        </Heading>
                        <Box mb="0" width="100%" minW="180px">
                            <AutocompleteSelectUsers
                                isLoading={isPending || getAllUsersIsLoading}
                                isInvalid={getAllUsersIsError}
                                size="sm"
                                placeholder="Find users..."
                                isDisabled={isPending || !isAdmin}
                                selectedOptions={[]}
                                onChange={handleAddUser}
                            />
                        </Box>
                    </Box>
                </Td>
                <EditProjectPermissionsUsersCellAllowed />
                <EditProjectPermissionsUsersCellAllowed />
                <EditProjectPermissionsUsersCellAllowed />
                <EditProjectPermissionsUsersCellAllowed />
                <EditProjectPermissionsUsersCellAllowed />
                <EditProjectPermissionsUsersCellAllowed />
            </Tr>
            {(data?.admins || []).map((admin) => {
                const adminProfile = allUsers?.profiles.find((user) => user.sub?.toString() === admin);
                if (!admin || !adminProfile) return null;
                return (
                    <Tr key={admin}>
                        <Td color="black">
                            <Box display="flex" alignItems="center" justifyContent="space-between">
                                <Text fontSize="xs" whiteSpace="wrap" maxW="180px">
                                    {adminProfile?.username}
                                    <br />
                                    {' <'}
                                    {adminProfile?.email}
                                    {'>'}
                                </Text>
                                <IconButton
                                    onClick={() => handleRemoveUser(adminProfile)}
                                    marginLeft="auto"
                                    aria-label="remove"
                                    minW="20px"
                                    w="20px"
                                    h="20px"
                                    colorScheme="red"
                                    ml="2"
                                >
                                    <XIcon fontSize="16px" />
                                </IconButton>
                            </Box>
                        </Td>
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellAllowed />
                    </Tr>
                );
            })}
        </>
    );
}

export default EditProjectPermissionsUsersAdmins;
