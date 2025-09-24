import { IBrainlifeLiteProfile } from '@/hooks/useGetUserById';
import useGetUsersById, { queryUsers } from '@/hooks/useGetUsersById';
import { Autocomplete, CircularProgress, TextField } from '@mui/material';
import { useEffect, useState } from 'react';

function AutocompleteSelectUsersFromServer({
    onSelectUser,
    isLoading = false,
    disabled = false,
}: {
    isLoading?: boolean;
    disabled?: boolean;
    onSelectUser: (user: IBrainlifeLiteProfile) => void;
}) {
    const [value, setValue] = useState<string | null>(null);
    const { data: allUsers, isLoading: getUsersIsLoading } = useGetUsersById([], true);

    return (
        <Autocomplete
            onChange={(_, newValue) => {
                if (!newValue) return;
                onSelectUser(newValue as IBrainlifeLiteProfile);
            }}
            sx={{
                width: '100%',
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
                <li {...params} style={{ fontSize: '10px' }} key={option._id}>
                    {option.fullname} {`<${option.email}>`}
                </li>
            )}
            noOptionsText={<div style={{ fontSize: '10px' }}>no users found</div>}
            renderInput={(params) => (
                <TextField
                    {...params}
                    slotProps={{
                        input: {
                            ...params.InputProps,
                            style: {
                                fontSize: '10px',
                            },
                            endAdornment:
                                getUsersIsLoading || isLoading ? (
                                    <CircularProgress color="primary" size={16} />
                                ) : (
                                    params.InputProps.endAdornment || null
                                ),
                        },
                    }}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    size="small"
                    sx={{
                        bgcolor: 'white',
                        borderRadius: '8px',
                    }}
                    placeholder="add admins..."
                />
            )}
        />
    );
}

export default AutocompleteSelectUsersFromServer;
