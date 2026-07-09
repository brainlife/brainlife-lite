import SelectGithubBranch from '@/components/SelectGithubBranch';
import { useAuth } from '@/contexts/AuthContext';
import { createNewAppEditDraft, serializeEditDraft } from '@/features/Apps/AppSettings.helpers';
import useCreateApp from '@/hooks/useCreateApp';
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    InputAdornment,
    Link,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { enqueueSnackbar } from 'notistack';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface NewAppModalProps {
    isOpen: boolean;
    onClose: () => void;
}

function NewAppModal({ isOpen, onClose }: NewAppModalProps) {
    const [name, setName] = useState('');
    const [nameTouched, setNameTouched] = useState(false);
    const [github, setGithub] = useState('');
    const [githubTouched, setGithubTouched] = useState(false);
    const [githubBranch, setGithubBranch] = useState('');
    const [githubBranchTouched, setGithubBranchTouched] = useState(false);

    const navigate = useNavigate();
    const { auth } = useAuth();
    const { mutate: createApp, isPending } = useCreateApp();

    const isNameError = name.trim().length === 0;
    const trimmedGithub = github.trim();
    const isGithubError = trimmedGithub.length === 0 || trimmedGithub.split('/').length !== 2;
    const isGithubBranchError = githubBranch.trim().length === 0;
    const showMainBranchWarning = githubBranch === 'master' || githubBranch === 'main';

    const handleClose = () => {
        setName('');
        setNameTouched(false);
        setGithub('');
        setGithubTouched(false);
        setGithubBranch('');
        setGithubBranchTouched(false);
        onClose();
    };

    const handleCreateApp = () => {
        setNameTouched(true);
        setGithubTouched(true);
        setGithubBranchTouched(true);
        if (isNameError || isGithubError || isGithubBranchError) return;

        const creatorSub = auth.payload.sub?.toString();
        if (!creatorSub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to create an app' });
            return;
        }

        const draft = createNewAppEditDraft();
        draft.app.name = name.trim();
        draft.app.github = trimmedGithub;
        draft.app.github_branch = githubBranch.trim();
        draft.app.admins = [creatorSub];

        createApp(serializeEditDraft(draft), {
            onSuccess: (createdApp) => {
                enqueueSnackbar('App created successfully!', { variant: 'success' });
                handleClose();
                navigate(`/apps/${createdApp._id}/settings`);
            },
            onError: (error) => {
                console.error('Failed to create app:', error);
                enqueueSnackbar('Failed to create app. Please try again.', { variant: 'error' });
            },
        });
    };

    return (
        <Dialog open={isOpen} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle variant="h6">Create New App</DialogTitle>

            <DialogContent>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, padding: '6px 0' }}>
                    <Box>
                        <Typography gutterBottom>App Name *</Typography>
                        <TextField
                            value={name}
                            onChange={(event) => {
                                setNameTouched(true);
                                setName(event.target.value);
                            }}
                            error={isNameError && nameTouched}
                            helperText={isNameError && nameTouched ? 'App name is required' : ''}
                            fullWidth
                            placeholder="My new app"
                            disabled={isPending}
                        />
                    </Box>

                    <Box>
                        <Typography gutterBottom>Source Code *</Typography>
                        <Stack spacing={2}>
                            <TextField
                                value={github}
                                onChange={(event) => {
                                    setGithubTouched(true);
                                    setGithub(event.target.value);
                                    setGithubBranch('');
                                    setGithubBranchTouched(false);
                                }}
                                error={isGithubError && githubTouched}
                                helperText={
                                    isGithubError && githubTouched
                                        ? trimmedGithub.length === 0
                                            ? 'GitHub repo is required'
                                            : "Enter repo in 'orgname/reponame' format"
                                        : ''
                                }
                                fullWidth
                                placeholder="github-org/app-name"
                                disabled={isPending}
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Typography color="grey.400" sx={{ userSelect: 'none' }}>
                                                    https://github.com/
                                                </Typography>
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                            <SelectGithubBranch
                                appRepo={github}
                                selectedGithubBranch={githubBranch}
                                onSelectGithubBranch={(branch) => {
                                    setGithubBranchTouched(true);
                                    setGithubBranch(branch);
                                }}
                            />
                            {isGithubBranchError && githubBranchTouched && (
                                <Typography variant="caption" color="error">
                                    Please select a GitHub branch
                                </Typography>
                            )}
                            {showMainBranchWarning && (
                                <Alert severity="warning">
                                    You should avoid releasing an App with master/main branch. Please read{' '}
                                    <Link
                                        href="https://brainlife.io/docs/apps/versioning/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Versioning Tips
                                    </Link>
                                </Alert>
                            )}
                        </Stack>
                    </Box>
                </Box>
            </DialogContent>

            <DialogActions sx={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between' }}>
                <Button onClick={handleClose} disabled={isPending} color="error" size="small" disableElevation>
                    Cancel
                </Button>
                <Button
                    disabled={isNameError || isGithubError || isGithubBranchError}
                    onClick={handleCreateApp}
                    loading={isPending}
                    sx={{ width: 'initial' }}
                    size="small"
                    disableElevation
                    variant="contained"
                    color="primary"
                >
                    Create App
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default NewAppModal;
