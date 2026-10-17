import { IBrainlifeLiteProfile, userQueries } from '@/hooks/userQueries';
import { Autocomplete, CircularProgress, TextField } from '@mui/material';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

function AutocompleteSelectUsersFromServer({
    onSelectUser,
    isLoading = false,
    disabled = false,
    size = 'small',
    placeholder = 'add admins...',
}: {
    isLoading?: boolean;
    disabled?: boolean;
    size?: 'small' | 'medium';
    onSelectUser: (user: IBrainlifeLiteProfile) => void;
    placeholder?: string;
}) {
    const [value, setValue] = useState<string | null>(null);
    const { data: allUsers, isLoading: getUsersIsLoading } = useQuery(userQueries.byIds.ids([], true));

    return (
        <Autocomplete
            disabled={disabled}
            size={size}
            onChange={(_, newValue) => {
                if (!newValue) return;
                onSelectUser(newValue as IBrainlifeLiteProfile);
            }}
            sx={{
                width: '100%',
            }}
            slotProps={{
                popper: {
                    placement: 'bottom-start',
                    modifiers: [
                        {
                            name: 'flip',
                            enabled: false,
                        },
                    ],
                },
            }}
            filterOptions={(options) => {
                return options.filter((option) => {
                    const optionWithValues = `${option.fullname?.toLocaleLowerCase() ?? ''}${option.email?.toLocaleLowerCase() || ''}${option.username?.toLocaleLowerCase() || ''}`;
                    return optionWithValues.includes(value?.toLocaleLowerCase() ?? '');
                });
            }}
            loading={isLoading}
            getOptionLabel={(x) => x.fullname || ''}
            options={allUsers?.profiles ?? []}
            renderOption={(params, option) => (
                <li {...params} key={option._id}>
                    {option.fullname} {`<${option.email}>`}
                </li>
            )}
            noOptionsText={<div>no users found</div>}
            renderInput={(params) => (
                <TextField
                    {...params}
                    slotProps={{
                        input: {
                            ...params.InputProps,
                            endAdornment:
                                getUsersIsLoading || isLoading ? (
                                    <CircularProgress color="primary" size={size === 'medium' ? 20 : 16} />
                                ) : (
                                    params.InputProps.endAdornment || null
                                ),
                        },
                    }}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    size={size}
                    placeholder={placeholder}
                />
            )}
        />
    );
}

export default AutocompleteSelectUsersFromServer;
