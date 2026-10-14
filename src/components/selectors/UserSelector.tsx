import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import { Autocomplete, Box, Chip, Stack, TextField, Typography } from '@mui/material';

export function getUserLabel(user: IBrainlifeLiteProfile): string {
    if (user.fullname && user.email) {
        return `${user.fullname} <${user.email}>`;
    }

    return user.fullname || user.username || user.email || user.sub?.toString() || 'Unknown user';
}

function UserSelector({
    options,
    value,
    isLoading = false,
    onChange,
    label = 'Users',
    size = 'medium',
    limitTags,
}: {
    options: IBrainlifeLiteProfile[];
    value: IBrainlifeLiteProfile[];
    isLoading?: boolean;
    onChange: (users: IBrainlifeLiteProfile[]) => void;
    label?: string;
    size?: 'small' | 'medium';
    limitTags?: number;
}) {
    return (
        <Autocomplete
            multiple
            size={size}
            limitTags={limitTags}
            loading={isLoading}
            options={options}
            value={value}
            onChange={(_, users) => onChange(users)}
            getOptionLabel={getUserLabel}
            isOptionEqualToValue={(option, selected) =>
                (option.sub?.toString() ?? '') === (selected.sub?.toString() ?? '')
            }
            filterOptions={(filterableOptions, { inputValue }) => {
                const query = inputValue.trim().toLowerCase();
                if (!query) return filterableOptions;

                return filterableOptions.filter((user) => {
                    const searchableText = `${user.fullname?.toLowerCase() ?? ''}${user.email?.toLowerCase() ?? ''}${user.username?.toLowerCase() ?? ''}`;
                    return searchableText.includes(query);
                });
            }}
            renderValue={(selectedUsers, getItemProps) =>
                selectedUsers.map((user, index) => (
                    <Chip
                        {...getItemProps({ index })}
                        key={user.sub?.toString() ?? ''}
                        size="small"
                        label={getUserLabel(user)}
                    />
                ))
            }
            renderOption={(props, user) => {
                const { key, ...optionProps } = props;
                console.log({ user });
                return (
                    <Box key={key} component="li" {...optionProps} width="100%" minWidth={0}>
                        <Stack width="100%">
                            <Typography variant="body2" noWrap>
                                {user.fullname ?? user.username}
                            </Typography>
                            {user.email && (
                                <Typography variant="body2" color="text.secondary" noWrap>
                                    {user.email}
                                </Typography>
                            )}
                        </Stack>
                    </Box>
                );
            }}
            renderInput={(params) => <TextField {...params} label={label} placeholder="Filter..." />}
        />
    );
}

export default UserSelector;
