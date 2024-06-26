import { Box, Heading, Tag, TagCloseButton, TagLabel, Text, useToast } from '@chakra-ui/react';
import { ActionMeta, MultiValue } from 'chakra-react-select';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import Autocomplete, { IAutocompleteBaseOption } from '../../components/Autocomplete';
import useGetPublicationById from '../../hooks/useGetPublicationById';
import { IBrainlifeLiteProfile } from '../../hooks/useGetUserById';
import useGetUsersById from '../../hooks/useGetUsersById';
import useUpdatePublicationById from '../../hooks/useUpdatePublicationById';

// export type BrainlifeProfileOption = IBrainlifeLiteProfile & { label: string; value:  }

function ProjectPublicationEditAuthors() {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data } = useGetPublicationById(publicationId);
    const { data: users, isLoading, isError } = useGetUsersById([], true);
    const { mutate, isPending } = useUpdatePublicationById();

    const options: IAutocompleteBaseOption<IBrainlifeLiteProfile>[] = useMemo(() => {
        if (!users?.profiles) return [];
        return users.profiles.map((user) => ({
            label: user.fullname || '',
            value: user,
            isFixed: false,
            isDisabled: false,
        }));
    }, [users?.profiles]);

    const mappedAuthors: IAutocompleteBaseOption<IBrainlifeLiteProfile>[] = useMemo(() => {
        if (!data?.authors) return [];
        const selectedUsers = (users?.profiles || []).filter((user) =>
            data.authors!.includes(user?.sub?.toString() || '')
        );
        return selectedUsers.map((user) => ({
            label: user.fullname || '',
            value: user,
            isFixed: false,
            isDisabled: false,
        }));
    }, [data?.authors, users?.profiles]);

    const handleChange = (
        newValue: MultiValue<IAutocompleteBaseOption<IBrainlifeLiteProfile>>,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        _actionMeta: ActionMeta<IAutocompleteBaseOption<IBrainlifeLiteProfile>>
    ) => {
        const newIds = newValue.map((user) => user.value.sub?.toString() || '');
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

    if (isError) {
        return (
            <Box>
                <Text color="error">There was an error fetching users</Text>
            </Box>
        );
    }

    return (
        <Box>
            <Heading size="md" mb="4" color="primary.400">
                Authors
            </Heading>
            <Autocomplete
                isLoading={isLoading || isPending}
                onChange={handleChange}
                selectedOptions={mappedAuthors}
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

export default ProjectPublicationEditAuthors;
