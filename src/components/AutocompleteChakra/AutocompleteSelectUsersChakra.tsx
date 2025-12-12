import { Box, Tag, TagCloseButton, TagLabel, Text } from '@chakra-ui/react';
import { ActionMeta, MultiValue } from 'chakra-react-select';
import { useMemo } from 'react';
import AutocompleteAsync from './AutocompleteAsyncChakra';
import { IBrainlifeLiteProfile, queryUsers, userQueries } from '@/hooks/userQueries';
import { IAutocompleteBaseOption } from './AutocompleteChakra.types';
import { useQuery } from '@tanstack/react-query';

let debounce: NodeJS.Timeout;

function AutocompleteSelectUsers({
    selectedOptions,
    isLoading = false,
    onChange,
    isInvalid = false,
    isDisabled = false,
    placeholder = 'select...',
    size = 'md',
}: {
    selectedOptions: string[];
    onChange: (
        newValue: MultiValue<IAutocompleteBaseOption<IBrainlifeLiteProfile>>,
        actionMeta: ActionMeta<IAutocompleteBaseOption<IBrainlifeLiteProfile>>
    ) => void;
    isLoading?: boolean;
    isInvalid?: boolean;
    isDisabled?: boolean;
    placeholder?: string;
    size?: 'sm' | 'md' | 'lg';
}) {
    const {
        data: allUsers,
        isLoading: getAllUsersIsLoading,
        isError: getAllUsersIsError,
    } = useQuery(userQueries.byIds.ids([], true));

    const getOptions = async (userInput: string): Promise<IAutocompleteBaseOption<IBrainlifeLiteProfile>[]> => {
        clearTimeout(debounce);
        // even though this promise does not resolve when the timeout is cleared, it should be garbage collected as there is no reference to it
        return new Promise((res, rej) => {
            debounce = setTimeout(async () => {
                try {
                    const users = await queryUsers({
                        find: JSON.stringify({ $or: [{ fullname: { $regex: userInput, $options: 'i' } }] }),
                    });
                    res(
                        users.data.profiles.map((user) => ({
                            label: user.fullname || '',
                            value: user,
                            isFixed: false,
                            isDisabled: false,
                        }))
                    );
                } catch (error) {
                    rej(error);
                }
            }, 500);
        });
    };

    const mappedIdsToUsers: IAutocompleteBaseOption<IBrainlifeLiteProfile>[] = useMemo(() => {
        if (!selectedOptions || selectedOptions.length === 0) return [];
        const selectedUsers = (allUsers?.profiles || []).filter((user) =>
            selectedOptions.includes(user?.sub?.toString() || '')
        );
        return selectedUsers.map((user) => ({
            label: user.fullname || '',
            value: user,
            isFixed: false,
            isDisabled: false,
        }));
    }, [selectedOptions, allUsers?.profiles]);

    if (getAllUsersIsError) {
        return (
            <Text fontSize="sm" color="error">
                There was an error retrieving users
            </Text>
        );
    }

    return (
        <Box w="100%">
            <AutocompleteAsync
                isInvalid={isInvalid}
                isDisabled={isDisabled}
                isClearable={false}
                size={size}
                placeholder={placeholder}
                isLoading={isLoading || getAllUsersIsLoading}
                selectedOptions={mappedIdsToUsers}
                getOptionsRequest={getOptions}
                onChange={onChange}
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

export default AutocompleteSelectUsers;
