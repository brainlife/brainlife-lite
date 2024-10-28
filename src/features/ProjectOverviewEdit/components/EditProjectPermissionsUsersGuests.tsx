import { Box, useToast, Tr, Td, Text, Heading, IconButton } from '@chakra-ui/react';
import { MultiValue } from 'chakra-react-select';
import { useParams } from 'react-router-dom';
import useGetProjectById from '@hooks/useGetProjectById';
import { IBrainlifeLiteProfile } from '@hooks/useGetUserById';
import useProjectPrivileges from '@hooks/useProjectPrivileges';
import useUpdateProjectById from '@hooks/useUpdateProjectById';
import AutocompleteSelectUsers from '@components/Autocomplete/AutocompleteSelectUsers';
import { IAutocompleteBaseOption } from '@/components/Autocomplete/Autocomplete.types';
import EditProjectPermissionsUsersCellAllowed from './EditProjectPermissionsUsersCellAllowed';
import EditProjectPermissionsUsersCellNotAllowed from './EditProjectPermissionsUsersCellNotAllowed';
import useGetUsersById from '@/hooks/useGetUsersById';
import { XIcon } from 'lucide-react';

// export type BrainlifeProfileOption = IBrainlifeLiteProfile & { label: string; value:  }

function EditProjectPermissionsUsersGuests() {
    const { data: allUsers, isLoading: getAllUsersIsLoading, isError: getAllUsersIsError } = useGetUsersById([], true);
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate, isPending } = useUpdateProjectById();
    const { isAdmin } = useProjectPrivileges(projectId);

    const handleAddUser = (newValue: MultiValue<IAutocompleteBaseOption<IBrainlifeLiteProfile>>) => {
        const currentIds = new Set<string>();
        data?.guests.forEach((id) => currentIds.add(id));
        newValue.forEach((user) => currentIds.add(user.value.sub?.toString() || ''));
        const projectOwner = data?.user_id;
        if (!projectOwner) return;

        const newIds = Array.from(currentIds);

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

    const handleRemoveUser = (user: IBrainlifeLiteProfile) => {
        const update = [...(data?.guests || []).filter((id) => id !== user.sub?.toString())];

        mutate(
            { _id: projectId, guests: update },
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
        <>
            <Tr borderTop="2px solid" borderColor="lightgray">
                <Td>
                    <Box>
                        <Heading mr="2" mb="2" size="xs">
                            Guests ({data?.guests.length || 0})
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
                <EditProjectPermissionsUsersCellNotAllowed />
                <EditProjectPermissionsUsersCellAllowed />
                <EditProjectPermissionsUsersCellNotAllowed />
                <EditProjectPermissionsUsersCellNotAllowed />
                <EditProjectPermissionsUsersCellNotAllowed />
            </Tr>
            {(data?.guests || []).map((guest) => {
                const guestProfile = allUsers?.profiles.find((user) => user.sub?.toString() === guest);
                if (!guest || !guestProfile) return null;
                return (
                    <Tr key={guest}>
                        <Td color="black">
                            <Box display="flex" alignItems="center" justifyContent="space-between">
                                <Text fontSize="xs" whiteSpace="wrap" maxW="180px">
                                    {guestProfile?.username}
                                    <br />
                                    {' <'}
                                    {guestProfile?.email}
                                    {'>'}
                                </Text>
                                <IconButton
                                    onClick={() => handleRemoveUser(guestProfile)}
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
                        <EditProjectPermissionsUsersCellNotAllowed />
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellNotAllowed />
                        <EditProjectPermissionsUsersCellNotAllowed />
                        <EditProjectPermissionsUsersCellNotAllowed />
                    </Tr>
                );
            })}
        </>
    );
}

export default EditProjectPermissionsUsersGuests;
