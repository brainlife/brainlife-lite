import { useMemo } from 'react';
import { IBrainlifeLiteProfile } from '../hooks/useGetUserById';
import Autocomplete, { IAutocompleteBaseOption } from './Autocomplete';
import useGetUsersById from '../hooks/useGetUsersById';
import { Tag, TagCloseButton, TagLabel, Text } from '@chakra-ui/react';
import { ActionMeta, MultiValue } from 'chakra-react-select';

function AutocompleteSelectUsers({
    selectedOptions,
    isLoading = false,
    onChange,
    isInvalid = false,
    isDisabled = false,
}: {
    selectedOptions: string[];
    onChange: (
        newValue: MultiValue<IAutocompleteBaseOption<IBrainlifeLiteProfile>>,
        actionMeta: ActionMeta<IAutocompleteBaseOption<IBrainlifeLiteProfile>>
    ) => void;
    isLoading?: boolean;
    isInvalid?: boolean;
    isDisabled?: boolean;
}) {
    const { data: users, isLoading: getUsersIsLoading, isError: getUsersIsError } = useGetUsersById([], true);

    const options: IAutocompleteBaseOption<IBrainlifeLiteProfile>[] = useMemo(() => {
        if (!users?.profiles) return [];
        return users.profiles.map((user) => ({
            label: user.fullname || '',
            value: user,
            isFixed: false,
            isDisabled: false,
        }));
    }, [users?.profiles]);

    const mappedIdsToUsers: IAutocompleteBaseOption<IBrainlifeLiteProfile>[] = useMemo(() => {
        if (!selectedOptions || selectedOptions.length === 0) return [];
        const selectedUsers = (users?.profiles || []).filter((user) =>
            selectedOptions.includes(user?.sub?.toString() || '')
        );
        return selectedUsers.map((user) => ({
            label: user.fullname || '',
            value: user,
            isFixed: false,
            isDisabled: false,
        }));
    }, [selectedOptions, users?.profiles]);

    if (getUsersIsError) {
        return (
            <Text fontSize="sm" color="error">
                There was an error retrieving users
            </Text>
        );
    }

    return (
        <Autocomplete
            isInvalid={isInvalid}
            isDisabled={isDisabled}
            isLoading={getUsersIsLoading || isLoading}
            onChange={onChange}
            selectedOptions={mappedIdsToUsers}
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
    );
}

export default AutocompleteSelectUsers;
