import { Box, Tag, TagCloseButton, TagLabel, Text, useToast } from '@chakra-ui/react';
import { MultiValue } from 'chakra-react-select';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import Autocomplete, { IAutocompleteBaseOption } from '../../components/Autocomplete';
import useGetProjectById from '../../hooks/useGetProjectById';
import { IBrainlifeLiteProfile } from '../../hooks/useGetUserById';
import useGetUsersById from '../../hooks/useGetUsersById';
import useProjectPrivileges from '../../hooks/useProjectPrivileges';
import useUpdateProjectById from '../../hooks/useUpdateProjectById';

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

    const handleChange = (newValue: MultiValue<IAutocompleteBaseOption<IBrainlifeLiteProfile>>) => {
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
            <Autocomplete
                isLoading={isLoading || isPending}
                isDisabled={isLoading || isPending || !isAdmin}
                onChange={handleChange}
                selectedOptions={mappedAdmins}
                options={options}
                formatLabel={(data) => `${data.value.fullname || ''} <${data.value.email || ''}>`}
                components={{
                    MultiValue: (props) => {
                        return (
                            <Tag borderRadius="full" m="1px" size="md" fontWeight="normal" textTransform="none">
                                <TagLabel>{props.data.value.fullname}</TagLabel>
                                <TagCloseButton
                                    as="div"
                                    onClick={(e) => {
                                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                        if (props.removeProps?.onClick) props.removeProps.onClick(e as any);
                                    }}
                                />
                            </Tag>
                        );
                    },
                }}
            />
        </Box>
    );
}

export default EditProjectPermissionsUsersAdmins;
