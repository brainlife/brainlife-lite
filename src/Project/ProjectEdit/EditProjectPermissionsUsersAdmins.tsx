import { Badge, Box, Heading, Tag, TagCloseButton, TagLabel, Text, useToast } from '@chakra-ui/react';
import { ActionMeta, MultiValue } from 'chakra-react-select';
import { useParams } from 'react-router-dom';
import Autocomplete, { IAutocompleteBaseOption } from '../../components/Autocomplete';
import useGetProjectById from '../../hooks/useGetProjectById';
import { IBrainlifeLiteProfile } from '../../hooks/useGetUserById';
import useGetUsersById, { queryUsers } from '../../hooks/useGetUsersById';
import { useMemo } from 'react';
import useUpdateProjectById from '../../hooks/useUpdateProjectById';
import useProjectPrivileges from '../../hooks/useProjectPrivileges';

// export type BrainlifeProfileOption = IBrainlifeLiteProfile & { label: string; value:  }

function EditProjectPermissionsUsersAdmins() {
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { data: users, isLoading, isError } = useGetUsersById([], true);
    const { mutate, isPending } = useUpdateProjectById();
    const { isAdmin } = useProjectPrivileges(projectId);

    const options: IAutocompleteBaseOption<IBrainlifeLiteProfile>[] = useMemo(() => {
        if (!users?.profiles) return [];
        return users.profiles.map((user) => ({
            label: user.fullname || '',
            value: user,
            isFixed: false,
            isDisabled: false,
        }));
    }, [users?.profiles]);

    const mappedAdmins: IAutocompleteBaseOption<IBrainlifeLiteProfile>[] = useMemo(() => {
        if (!data?.admins) return [];
        const selectedUsers = (users?.profiles || []).filter((user) =>
            data?.admins.includes(user?.sub?.toString() || '')
        );
        return selectedUsers.map((user) => ({
            label: user.fullname || '',
            value: user,
            isFixed: false,
            isDisabled: false,
        }));
    }, [data?.admins, users?.profiles]);

    const handleChange = (
        newValue: MultiValue<IAutocompleteBaseOption<IBrainlifeLiteProfile>>,
        _actionMeta: ActionMeta<IAutocompleteBaseOption<IBrainlifeLiteProfile>>
    ) => {
        const newIds = newValue.map((user) => user.value.sub?.toString() || '');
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

    if (isError) {
        return (
            <Box>
                <Text color="error">There was an error fetching users</Text>
            </Box>
        );
    }

    return (
        <Box mb="0">
            {/* <Box mb="2">
                <Heading size="sm" mb="1">
                    Admins
                </Heading>
                <Text fontSize="sm" color="muted">
                    Can update project metadata and groups
                </Text>
            </Box> */}
            <Box>
                <Box>
                    <Autocomplete
                        isLoading={isLoading || isPending}
                        isDisabled={isLoading || isPending || !isAdmin}
                        onChange={handleChange}
                        selectedOptions={mappedAdmins}
                        options={options}
                        formatLabel={(data) => `${data.value.fullname || ''} <${data.value.email || ''}>`}
                        components={{
                            MultiValue: (props) => {
                                console.log(props);
                                return (
                                    <Tag borderRadius="full" m="1px" size="md" fontWeight="normal" textTransform="none">
                                        <TagLabel>{props.data.value.fullname}</TagLabel>
                                        <TagCloseButton
                                            as="div"
                                            onClick={(e) => {
                                                if (props.removeProps?.onClick) props.removeProps.onClick(e as any);
                                            }}
                                        />
                                    </Tag>
                                );
                            },
                        }}
                    />
                </Box>
            </Box>
        </Box>
    );
}

export default EditProjectPermissionsUsersAdmins;
