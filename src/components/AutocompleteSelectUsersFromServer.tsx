import { IBrainlifeLiteProfile } from '@/hooks/useGetUserById';
import { queryUsers } from '@/hooks/useGetUsersById';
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
    const [users, setUsers] = useState<{ count: number; profiles: IBrainlifeLiteProfile[] }>({
        count: 0,
        profiles: [],
    });
    const [fetchUsersIsLoading, setFetchUsersIsLoading] = useState(false);

    useEffect(() => {
        if (value === null || value === '') {
            return setUsers({ count: 0, profiles: [] });
        }
        setFetchUsersIsLoading(true);
        const debounce = setTimeout(async () => {
            try {
                const users = await queryUsers({
                    find: JSON.stringify({ $or: [{ fullname: { $regex: value, $options: 'i' } }] }),
                });

                setUsers(users.data);
            } catch (e) {
                console.error(e);
            } finally {
                setFetchUsersIsLoading(false);
            }
        }, 500);

        return () => {
            setFetchUsersIsLoading(false);
            clearTimeout(debounce);
        };
    }, [value]);

    return (
        <Autocomplete
            onChange={(_, newValue) => {
                if (!newValue) return;
                onSelectUser(newValue as IBrainlifeLiteProfile);
            }}
            sx={{
                width: '100%',
            }}
            filterOptions={(x) => x}
            disabled={disabled}
            getOptionLabel={(x) => x.fullname || ''}
            options={users.profiles}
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
                                fetchUsersIsLoading || isLoading ? (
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
