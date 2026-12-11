import AvatarProfile from '@/components/Avatar/AvatarProfile';
import { IBrainlifeLiteProfile, userQueries } from '@/domains/user/userQueries';
import { Autocomplete, Box, CircularProgress, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { HTMLAttributes, useEffect, useState } from 'react';

const USER_SEARCH_DEBOUNCE_MS = 250;

export function getUserLabel(user: IBrainlifeLiteProfile): string {
    if (user.fullname && user.email) {
        return `${user.fullname} <${user.email}>`;
    }

    return user.fullname || user.username || user.email || user.sub?.toString() || 'Unknown user';
}

function userMatchesQuery(user: IBrainlifeLiteProfile, query: string): boolean {
    const searchableText = `${user.fullname?.toLocaleLowerCase() ?? ''}${user.email?.toLocaleLowerCase() || ''}${user.username?.toLocaleLowerCase() || ''}${user.sub?.toString().toLocaleLowerCase() || ''}`;
    return searchableText.includes(query.toLocaleLowerCase());
}

function renderUserOption(params: HTMLAttributes<HTMLLIElement>, option: IBrainlifeLiteProfile) {
    return (
        <li
            {...params}
            key={option._id}
            style={{
                fontSize: '12px',
                wordBreak: 'break-all',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
            }}
        >
            <div>
                {option.fullname ?? option.username}
                {option.sub != null && ` · ${option.sub}`}
            </div>
            <div className="line-clamp-1">{`<${option.email}>`}</div>
        </li>
    );
}

function UsersSelector({
    selectedUsers,
    onSelectedUsersChange,
    isLoading = false,
    disabled = false,
    size = 'small',
    placeholder = 'add admins...',
    limitTags,
    excludeUser,
    userIds,
    filterSelectedOptions = true,
    label,
    error = false,
    helperText,
    required = false,
    id,
}: {
    selectedUsers: IBrainlifeLiteProfile[];
    onSelectedUsersChange: (users: IBrainlifeLiteProfile[]) => void;
    isLoading?: boolean;
    disabled?: boolean;
    size?: 'small' | 'medium';
    placeholder?: string;
    limitTags?: number;
    /** When set, profiles for which this returns true are left out of the options. */
    excludeUser?: (user: IBrainlifeLiteProfile) => boolean;
    /** Subs that can be chosen. Omit to search the directory as the user types. */
    userIds?: string[];
    /** Hide chosen users from the menu. Filters keep them so the row stays selected. */
    filterSelectedOptions?: boolean;
    label?: string;
    error?: boolean;
    helperText?: string;
    required?: boolean;
    id?: string;
}) {
    const restrictToUserIds = userIds !== undefined;
    const idsToQuery = userIds ?? [];
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

    useEffect(() => {
        const timeoutId = window.setTimeout(() => setDebouncedSearchQuery(searchQuery.trim()), USER_SEARCH_DEBOUNCE_MS);
        return () => window.clearTimeout(timeoutId);
    }, [searchQuery]);

    const { data: restrictedUsersData, isLoading: restrictedUsersAreLoading } = useQuery(
        userQueries.byIds.ids(idsToQuery, false)
    );
    const trimmedSearchQuery = searchQuery.trim();
    const { data: searchedUsersData, isLoading: searchedUsersAreLoading } = useQuery(
        userQueries.search(restrictToUserIds ? '' : debouncedSearchQuery)
    );
    const searchIsSettled = trimmedSearchQuery === debouncedSearchQuery;
    let loadedProfiles: IBrainlifeLiteProfile[] = [];
    if (restrictToUserIds && idsToQuery.length > 0) {
        loadedProfiles = restrictedUsersData?.profiles ?? [];
    } else if (!restrictToUserIds && trimmedSearchQuery.length > 0 && searchIsSettled) {
        loadedProfiles = searchedUsersData?.profiles ?? [];
    }
    const availableProfiles = loadedProfiles.filter((user) => !excludeUser?.(user));
    const availableSubs = new Set(availableProfiles.map((user) => user.sub));
    const profiles = [...selectedUsers.filter((user) => !availableSubs.has(user.sub)), ...availableProfiles];
    const isWaitingForSearch =
        !restrictToUserIds && trimmedSearchQuery.length > 0 && (!searchIsSettled || searchedUsersAreLoading);
    const showLoading = isLoading || (restrictToUserIds ? restrictedUsersAreLoading : isWaitingForSearch);

    return (
        <Autocomplete
            id={id}
            multiple
            disabled={disabled}
            size={size}
            limitTags={limitTags}
            value={selectedUsers}
            options={profiles}
            loading={showLoading}
            inputValue={searchQuery}
            onInputChange={(_, value) => setSearchQuery(value)}
            filterSelectedOptions={filterSelectedOptions}
            isOptionEqualToValue={(option, selected) => option.sub === selected.sub}
            getOptionLabel={(option) => option.fullname || option.username || option.email || ''}
            onChange={(_, users) => onSelectedUsersChange(users)}
            filterOptions={
                restrictToUserIds
                    ? (options, { inputValue }) => options.filter((option) => userMatchesQuery(option, inputValue))
                    : (options) => options
            }
            sx={{ width: '100%' }}
            slotProps={{
                popper: {
                    placement: 'bottom-start',
                    modifiers: [{ name: 'flip', enabled: false }],
                },
            }}
            renderValue={(users, getItemProps) =>
                users.map((user, index) => {
                    const { key, onDelete, ...itemProps } = getItemProps({ index });
                    return (
                        <Box key={user.sub ?? user._id ?? key} component="span" {...itemProps}>
                            <AvatarProfile
                                user={{
                                    fullname: user.fullname,
                                    username: user.username,
                                    email: user.email,
                                    avatar: user.avatar,
                                    bio: user.profile?.public?.bio,
                                    institution: user.profile?.public?.institution,
                                }}
                                displayName="fullname"
                                variant="dense"
                                onDelete={onDelete}
                            />
                        </Box>
                    );
                })
            }
            renderOption={(params, option) => renderUserOption(params, option)}
            noOptionsText={
                <Typography variant="body2">
                    {restrictToUserIds || trimmedSearchQuery.length > 0 ? 'No users found' : 'Type to search users'}
                </Typography>
            }
            renderInput={(params) => (
                <TextField
                    {...params}
                    slotProps={{
                        htmlInput: {
                            ...params.inputProps,
                            // Selected people live in chips, so the text input stays empty.
                            required: false,
                        },
                        input: {
                            ...params.InputProps,
                            endAdornment: showLoading ? (
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        right: 9,
                                        top: '50%',
                                        transform: 'translateY(-40%)',
                                    }}
                                >
                                    <CircularProgress color="primary" size={size === 'medium' ? 20 : 16} />
                                </Box>
                            ) : (
                                params.InputProps.endAdornment
                            ),
                        },
                    }}
                    label={label}
                    required={required}
                    error={error}
                    helperText={helperText}
                    size={size}
                    sx={{ bgcolor: 'background.paper', borderRadius: '8px' }}
                    placeholder={selectedUsers.length === 0 ? placeholder : ''}
                />
            )}
        />
    );
}

export default UsersSelector;
