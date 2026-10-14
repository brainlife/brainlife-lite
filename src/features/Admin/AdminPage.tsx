import AppRoutesStyles from '@/AppRoutes.styles';
import axiosInstance from '@/axios.config';
import { beginSwitchUser, exitSwitchUser, isSwitchUserActive } from './switchUser.helpers';
import { UserSearchField } from './UserSearchField';
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { Alert, Box, Button, IconButton, InputAdornment, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import MuiPreviewPage from '@/features/MuiPreview/MuiPreviewPage';

function AdminPage() {
    const { enqueueSnackbar } = useSnackbar();
    const { refreshJwt } = useAuth();
    const { pathname } = useLocation();
    const [tab, setTab] = useState(() => (pathname === '/mui' ? 2 : 0));
    const [isSwitchUserSession] = useState(() => isSwitchUserActive());

    const [isSwitchingUser, setIsSwitchingUser] = useState(false);
    const [isRefreshingToken, setIsRefreshingToken] = useState(false);

    const [jwtUser, setJwtUser] = useState<IBrainlifeLiteProfile | null>(null);
    const [ttl, setTtl] = useState('7d');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedJwt, setGeneratedJwt] = useState('');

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
        setIsRefreshingToken(true);
        void refreshJwt().finally(() => {
            setIsRefreshingToken(false);
        });
        enqueueSnackbar('Token refreshed', { variant: 'success' });
    };

    const handleGenerateJwt = async () => {
        if (!jwtUser?.sub) return;
        const trimmedTtl = ttl.trim();
        if (!trimmedTtl) {
            enqueueSnackbar('Enter a time-to-live', { variant: 'warning' });
            return;
        }

        setIsGenerating(true);
        setGeneratedJwt('');
        try {
            const response = await axiosInstance.get<{ jwt: string }>(
                `${import.meta.env.VITE_AUTH_API_URL}jwt/${jwtUser.sub}?ttl=${encodeURIComponent(trimmedTtl)}`
            );
            setGeneratedJwt(response.data.jwt);
        } catch {
            enqueueSnackbar('Failed to generate JWT', { variant: 'error' });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleCopyJwt = async () => {
        await navigator.clipboard.writeText(generatedJwt);
        enqueueSnackbar('JWT copied to clipboard', { variant: 'success' });
    };

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 6 }}>
            <Stack spacing={3} sx={{ maxWidth: tab === 2 ? undefined : 480 }}>
                <Typography variant="h5" color="primary.main" fontWeight={700}>
                    Admin
                </Typography>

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

                <Tabs value={tab} onChange={(_, value: number) => setTab(value)}>
                    <Tab label="Switch User" />
                    <Tab label="Generate JWT" />
                    <Tab label="MUI" />
                </Tabs>

                {tab === 0 && (
                    <Stack spacing={2}>
                        <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                            Switch to another user to inspect the platform as them.
                        </Typography>

                        <UserSearchField
                            label="Switch user"
                            value={null}
                            loading={isSwitchingUser}
                            disabled={isSwitchingUser}
                            onChange={(user) => void handleSwitchUser(user)}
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
                )}

                {tab === 2 && <MuiPreviewPage />}

                {tab === 1 && (
                    <Stack spacing={2}>
                        <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                            Generate a JWT for any user with a specific time-to-live.
                        </Typography>

                        <UserSearchField label="User" value={jwtUser} disabled={isGenerating} onChange={setJwtUser} />

                        <TextField
                            label="Time to live"
                            value={ttl}
                            onChange={(e) => setTtl(e.target.value)}
                            placeholder="e.g. 1d 7h 3m"
                            helperText="Combine days (d), hours (h), minutes (m)"
                        />

                        <Button
                            variant="contained"
                            onClick={() => void handleGenerateJwt()}
                            disabled={!jwtUser?.sub || isGenerating}
                        >
                            Generate JWT
                        </Button>

                        {generatedJwt && (
                            <TextField
                                label="JWT"
                                value={generatedJwt}
                                multiline
                                minRows={3}
                                slotProps={{
                                    input: {
                                        readOnly: true,
                                        endAdornment: (
                                            <InputAdornment position="end" sx={{ alignSelf: 'flex-start', mt: 1 }}>
                                                <IconButton onClick={() => void handleCopyJwt()} edge="end">
                                                    <ContentCopyIcon fontSize="small" />
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                        )}
                    </Stack>
                )}
            </Stack>
        </Box>
    );
}

export default AdminPage;
