import AppRoutesStyles from '@/AppRoutes.styles';
import axiosInstance from '@/axios.config';
import { getUserLabel } from '@/components/selectors/UserSelector';
import { beginSwitchUser, exitSwitchUser, isSwitchUserActive } from './switchUser.helpers';
import { IBrainlifeLiteProfile, queryUsers } from '@/hooks/userQueries';
import useRefreshToken from '@/hooks/useRefreshToken';
import { Alert, Autocomplete, Box, Button, Stack, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';

function AdminPage() {
    const { enqueueSnackbar } = useSnackbar();
    const [isSwitchingUser, setIsSwitchingUser] = useState(false);
    const [isSwitchUserSession] = useState(() => isSwitchUserActive());
    const [inputValue, setInputValue] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState('');
    const { mutate: refreshToken, isPending: isRefreshingToken } = useRefreshToken();

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            setDebouncedQuery(inputValue.trim());
        }, 250);
        return () => window.clearTimeout(timeoutId);
    }, [inputValue]);

    const { data: usersData, isFetching: isSearchingUsers } = useQuery({
        queryKey: ['admin', 'switch-user-search', debouncedQuery],
        queryFn: () => {
            const findClauses: object[] = [
                { fullname: { $regex: debouncedQuery, $options: 'i' } },
                { email: { $regex: debouncedQuery, $options: 'i' } },
            ];
            // `sub` is a numeric indexed field — exact-match when the query is all digits
            if (/^\d+$/.test(debouncedQuery)) {
                findClauses.push({ sub: Number(debouncedQuery) });
            }
            return queryUsers({
                find: JSON.stringify({ $or: findClauses }),
                limit: 50,
            });
        },
        enabled: debouncedQuery.length > 0,
    });

    const handleSwitchUser = async (user: IBrainlifeLiteProfile | null) => {
        if (!user?.sub) return;

        setIsSwitchingUser(true);
        try {
            const response = await axiosInstance.get<{ jwt: string }>(
                `${import.meta.env.VITE_AUTH_API_URL}jwt/${user.sub}`
            );
            beginSwitchUser(response.data.jwt);
            window.location.href = '/';
        } catch {
            enqueueSnackbar('Failed to switch user', { variant: 'error' });
            setIsSwitchingUser(false);
        }
    };

    const handleExitSwitchUser = () => {
        if (!exitSwitchUser()) {
            enqueueSnackbar('No saved admin session to restore', { variant: 'warning' });
            return;
        }
        window.location.href = '/';
    };

    const handleRefreshToken = () => {
        refreshToken(undefined, {
            onSuccess: () => {
                enqueueSnackbar('Token refreshed', { variant: 'success' });
            },
            onError: () => {
                enqueueSnackbar('Failed to refresh token', { variant: 'error' });
            },
        });
    };

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 6 }}>
            <Stack spacing={3} sx={{ maxWidth: 480 }}>
                <Stack>
                    <Typography variant="h5" color="primary.main" fontWeight={700}>
                        Admin
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                        Switch to another user to inspect the platform as them.
                    </Typography>
                </Stack>

                {isSwitchUserSession && (
                    <Alert
                        severity="warning"
                        action={
                            <Button color="inherit" size="small" onClick={handleExitSwitchUser}>
                                Exit
                            </Button>
                        }
                    >
                        You are viewing the platform as another user. Exit to restore your admin session.
                    </Alert>
                )}

                <Autocomplete
                    size="medium"
                    loading={isSearchingUsers || isSwitchingUser}
                    disabled={isSwitchingUser}
                    options={debouncedQuery.length > 0 ? usersData?.profiles ?? [] : []}
                    value={null}
                    inputValue={inputValue}
                    onInputChange={(_, value, reason) => {
                        if (reason === 'reset') return;
                        setInputValue(value);
                    }}
                    onChange={(_, user) => {
                        void handleSwitchUser(user);
                    }}
                    getOptionLabel={getUserLabel}
                    isOptionEqualToValue={(option, value) =>
                        (option.sub?.toString() ?? '') === (value.sub?.toString() ?? '')
                    }
                    filterOptions={(options) => options}
                    noOptionsText={debouncedQuery.length > 0 ? 'No users found' : 'Type to search users'}
                    renderOption={(props, user) => {
                        const { key, ...optionProps } = props;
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
                                    {user.sub != null && (
                                        <Typography variant="body2" color="text.secondary" noWrap>
                                            User Sub: {user.sub}
                                        </Typography>
                                    )}
                                </Stack>
                            </Box>
                        );
                    }}
                    renderInput={(params) => (
                        <TextField {...params} label="Switch user" placeholder="Search by name, email, or user id..." />
                    )}
                />

                <Stack direction="row" spacing={1}>
                    <Button variant="outlined" onClick={handleRefreshToken} disabled={isRefreshingToken}>
                        Refresh Token
                    </Button>
                    {isSwitchUserSession && (
                        <Button variant="contained" color="warning" onClick={handleExitSwitchUser}>
                            Exit Switch User
                        </Button>
                    )}
                </Stack>
            </Stack>
        </Box>
    );
}

export default AdminPage;
