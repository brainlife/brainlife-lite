import AvatarProfile from '@/components/Avatar/AvatarProfile';
import { IBrainlifeLiteProfile, userQueries } from '@/hooks/userQueries';
import { Autocomplete, Box, CircularProgress, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { HTMLAttributes } from 'react';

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
    /** Subs to load. Omit to load every user. */
    userIds?: string[];
    /** Hide chosen users from the menu. Filters keep them so the row stays selected. */
    filterSelectedOptions?: boolean;
}) {
    const queryAllUsers = userIds === undefined;
    const idsToQuery = userIds ?? [];
    const { data: usersData, isLoading: getUsersIsLoading } = useQuery(
        userQueries.byIds.ids(idsToQuery, queryAllUsers)
    );
    const loadedProfiles = queryAllUsers || idsToQuery.length > 0 ? usersData?.profiles ?? [] : [];
    const profiles = loadedProfiles.filter((user) => !excludeUser?.(user));
    const showLoading = getUsersIsLoading || isLoading;

    return (
        <Autocomplete
            multiple
            disabled={disabled}
            size={size}
            limitTags={limitTags}
            value={selectedUsers}
            options={profiles}
            loading={showLoading}
            filterSelectedOptions={filterSelectedOptions}
            isOptionEqualToValue={(option, selected) => option.sub === selected.sub}
            getOptionLabel={(option) => option.fullname || option.username || option.email || ''}
            onChange={(_, users) => onSelectedUsersChange(users)}
            filterOptions={(options, { inputValue }) =>
                options.filter((option) => userMatchesQuery(option, inputValue))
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
            noOptionsText={<Typography variant="body2">No users found</Typography>}
            renderInput={(params) => (
                <TextField
                    {...params}
                    slotProps={{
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
                    size={size}
                    sx={{ bgcolor: 'background.paper', borderRadius: '8px' }}
                    placeholder={selectedUsers.length === 0 ? placeholder : ''}
                />
            )}
        />
    );
}

export default UsersSelector;
