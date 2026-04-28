import { Box, Tag, TagCloseButton, TagLabel, Text } from '@chakra-ui/react';
import { ActionMeta, MultiValue } from 'chakra-react-select';
import { useMemo } from 'react';
import AutocompleteAsync from './AutocompleteAsyncChakra';
import { IBrainlifeLiteProfile, userQueries } from '@/hooks/userQueries';
import { IAutocompleteBaseOption } from './AutocompleteChakra.types';
import { useQuery } from '@tanstack/react-query';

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

    // Match warehouse-next pubform2/contactlist behavior: pull all active
    // profiles upfront and filter locally on fullname + email. The auth API
    // doesn't reliably support a single regex across both fields, so we filter
    // client-side for predictable results.
    const allProfileOptions: IAutocompleteBaseOption<IBrainlifeLiteProfile>[] = useMemo(() => {
        return (allUsers?.profiles || []).map((user) => ({
            label: `${user.fullname || ''} <${user.email || ''}>`,
            value: user,
            isFixed: false,
            isDisabled: false,
        }));
    }, [allUsers?.profiles]);

    const getOptions = async (userInput: string): Promise<IAutocompleteBaseOption<IBrainlifeLiteProfile>[]> => {
        const query = (userInput || '').trim().toLowerCase();
        if (!query) return allProfileOptions.slice(0, 50);
        return allProfileOptions
            .filter((opt) => {
                const fullname = (opt.value.fullname || '').toLowerCase();
                const email = (opt.value.email || '').toLowerCase();
                const username = (opt.value.username || '').toLowerCase();
                return fullname.includes(query) || email.includes(query) || username.includes(query);
            })
            .slice(0, 100);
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
                defaultOptions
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
