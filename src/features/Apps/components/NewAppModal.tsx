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
    Divider,
    InputAdornment,
    Link,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { enqueueSnackbar } from 'notistack';
import { FormEvent, useState } from 'react';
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

    const resetForm = () => {
        setName('');
        setNameTouched(false);
        setGithub('');
        setGithubTouched(false);
        setGithubBranch('');
        setGithubBranchTouched(false);
    };

    const handleClose = () => {
        if (isPending) return;
        resetForm();
        onClose();
    };

    const handleCreateApp = (event?: FormEvent) => {
        event?.preventDefault();
        setNameTouched(true);
        setGithubTouched(true);
        setGithubBranchTouched(true);
        if (isNameError || isGithubError || isGithubBranchError || isPending) return;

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
                resetForm();
                onClose();
                navigate(`/apps/${createdApp._id}/settings`);
            },
            onError: (error) => {
                console.error('Failed to create app:', error);
                enqueueSnackbar('Failed to create app. Please try again.', { variant: 'error' });
            },
        });
    };

    return (
        <Dialog
            open={isOpen}
            onClose={handleClose}
            maxWidth="sm"
            fullWidth
            slotProps={{
                paper: {
                    elevation: 0,
                    sx: {
                        borderRadius: 0.5,
                        border: '1px solid',
                        borderColor: 'divider',
                    },
                },
            }}
        >
            <form onSubmit={handleCreateApp}>
                <DialogTitle sx={{ px: 3, pt: 3, pb: 1 }}>
                    <Typography variant="h6" fontWeight="bold">
                        Create app
                    </Typography>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.75, lineHeight: 1.55, fontWeight: 400 }}
                    >
                        Register a processing app from a GitHub repository. Apps accept specific datatypes as input and
                        produce resulting datatypes.
                    </Typography>
                </DialogTitle>

                <DialogContent sx={{ px: 3, pt: 2, pb: 2 }}>
                    <Stack spacing={2.5} sx={{ mt: 1 }}>
                        <TextField
                            label="Name"
                            value={name}
                            onChange={(event) => {
                                setNameTouched(true);
                                setName(event.target.value);
                            }}
                            error={isNameError && nameTouched}
                            helperText={isNameError && nameTouched ? 'A name is required' : undefined}
                            fullWidth
                            required
                            autoFocus
                            placeholder="e.g. Freesurfer recon-all"
                            disabled={isPending}
                        />

                        <Box>
                            <TextField
                                label="GitHub repository"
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
                                            ? 'A GitHub repository is required'
                                            : "Use the 'orgname/reponame' format"
                                        : 'Source code used to run this app.'
                                }
                                fullWidth
                                required
                                placeholder="orgname/reponame"
                                disabled={isPending}
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                    sx={{ userSelect: 'none' }}
                                                >
                                                    github.com/
                                                </Typography>
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                            <Box sx={{ mt: 1.5 }}>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>
                                    Branch or tag
                                </Typography>
                                <SelectGithubBranch
                                    hideLabel
                                    appRepo={github}
                                    selectedGithubBranch={githubBranch}
                                    onSelectGithubBranch={(branch) => {
                                        setGithubBranchTouched(true);
                                        setGithubBranch(branch);
                                    }}
                                />
                                {isGithubBranchError && githubBranchTouched && (
                                    <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                                        Select a GitHub branch or tag
                                    </Typography>
                                )}
                                {showMainBranchWarning && (
                                    <Alert severity="warning" sx={{ mt: 1.5 }}>
                                        Avoid releasing an app from master or main. See{' '}
                                        <Link
                                            href="https://brainlife.io/docs/apps/versioning/"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            versioning tips
                                        </Link>
                                        .
                                    </Alert>
                                )}
                            </Box>
                        </Box>
                    </Stack>
                </DialogContent>

                <Divider />

                <DialogActions
                    sx={{
                        px: 3,
                        py: 1.5,
                        gap: 1,
                        bgcolor: 'grey.50',
                    }}
                >
                    <Button onClick={handleClose} disabled={isPending} color="inherit" size="small">
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isNameError || isGithubError || isGithubBranchError}
                        loading={isPending}
                        size="small"
                        disableElevation
                        variant="contained"
                        color="primary"
                    >
                        Create app
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}

export default NewAppModal;
