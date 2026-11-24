import axiosInstance from '@/axios.config';
import Page from '@/components/Layout/Page';
import PageSection from '@/components/Layout/PageSection';
import Tabs from '@/components/Tabs';
import { useAuth } from '@/contexts/AuthContext';
import MuiPreviewPage from '@/features/MuiPreview/MuiPreviewPage';
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { Alert, Button, Divider, IconButton, InputAdornment, Stack, TextField } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { beginSwitchUser, exitSwitchUser, isSwitchUserActive } from './switchUser.helpers';
import { UserSearchField } from './UserSearchField';
import EngineTeams from './EngineTeams';
import InfraHealthPrototype from './InfraHealthPrototype';

const ADMIN_TABS = [
    { label: 'Switch User', value: 0 },
    { label: 'Generate JWT', value: 1 },
    { label: 'MUI', value: 2 },
    { label: 'Engine teams', value: 3 },
    { label: 'Infrastructure health', value: 4 },
];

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
        <Page title="Admin">
            <Stack>
                <Tabs tabs={ADMIN_TABS} value={tab} onChange={setTab} />

                {isSwitchUserSession && (
                    <Alert
                        severity="warning"
                        sx={{ mt: 2 }}
                        action={
                            <Button color="inherit" size="medium" onClick={handleExitSwitchUser}>
                                Exit
                            </Button>
                        }
                    >
                        You are viewing the platform as another user. Exit to restore your admin session.
                    </Alert>
                )}

                {tab === 0 && (
                    <Stack sx={{ mt: 2 }}>
                        <PageSection
                            title="Switch user"
                            description="Switch to another user to inspect the platform as them."
                        >
                            <Stack spacing={2} sx={{ mt: 0.5 }}>
                                <UserSearchField
                                    label="Find a user"
                                    value={null}
                                    loading={isSwitchingUser}
                                    disabled={isSwitchingUser}
                                    onChange={(user) => void handleSwitchUser(user)}
                                />
                                <Divider />
                                <Stack direction="row" spacing={1}>
                                    <Button
                                        variant="outlined"
                                        onClick={handleRefreshToken}
                                        disabled={isRefreshingToken}
                                    >
                                        Refresh Token
                                    </Button>
                                    {isSwitchUserSession && (
                                        <Button variant="contained" color="warning" onClick={handleExitSwitchUser}>
                                            Exit Switch User
                                        </Button>
                                    )}
                                </Stack>
                            </Stack>
                        </PageSection>
                    </Stack>
                )}

                {tab === 1 && (
                    <Stack sx={{ mt: 2 }}>
                        <PageSection
                            title="Generate JWT"
                            description="Generate a JWT for any user with a specific time-to-live."
                        >
                            <Stack spacing={2} sx={{ mt: 0.5 }}>
                                <UserSearchField
                                    label="User"
                                    value={jwtUser}
                                    disabled={isGenerating}
                                    onChange={setJwtUser}
                                />
                                <TextField
                                    label="Time to live"
                                    value={ttl}
                                    onChange={(e) => setTtl(e.target.value)}
                                    placeholder="e.g. 1d 7h 3m"
                                    helperText="Combine days (d), hours (h), minutes (m)"
                                />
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
                                                    <InputAdornment
                                                        position="end"
                                                        sx={{ alignSelf: 'flex-start', mt: 1 }}
                                                    >
                                                        <IconButton onClick={() => void handleCopyJwt()} edge="end">
                                                            <ContentCopyIcon fontSize="small" />
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            },
                                        }}
                                    />
                                )}
                                <Button
                                    variant="contained"
                                    size="large"
                                    sx={{ maxWidth: 200 }}
                                    onClick={() => void handleGenerateJwt()}
                                    disabled={!jwtUser?.sub || isGenerating}
                                >
                                    Generate JWT
                                </Button>
                            </Stack>
                        </PageSection>
                    </Stack>
                )}

                {tab === 2 && <MuiPreviewPage />}

                {tab === 3 && <EngineTeams />}

                {tab === 4 && <InfraHealthPrototype />}
            </Stack>
        </Page>
    );
}

export default AdminPage;
