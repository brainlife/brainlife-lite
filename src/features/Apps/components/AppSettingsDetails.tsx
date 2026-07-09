import SelectGithubBranch from '@/components/SelectGithubBranch';
import ConfirmationDialog from '@/components/ConfirmationDialog';
import { AppEditFormApi } from '@/features/Apps/hooks/useAppEditForm';
import useDeleteAppById from '@/hooks/useDeleteAppById';
import { getId } from '@/utils/common';
import {
    Alert,
    Avatar,
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    InputAdornment,
    Link,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { Trash2 } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppDeprecatedBySearch from './AppDeprecatedBySearch';
import AppMaintainersEditor from './AppMaintainersEditor';
import AppProjectsEditor from './AppProjectsEditor';
import { EditFormField } from '@/components/EditForm/EditFormField';
import EditFormSection from '@/components/EditForm/EditFormSection';

const textFieldSx = { maxWidth: '100%' };

function AppSettingsDetails({ editForm }: { editForm: AppEditFormApi }) {
    const { draft, updateAppField, addMaintainer, removeMaintainer, setProjects } = editForm;
    const { app } = draft;
    const showMainBranchWarning = app.github_branch === 'master' || app.github_branch === 'main';
    const [deleteDialogIsOpen, setDeleteDialogIsOpen] = useState(false);
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: deleteApp, isPending: isDeletingApp } = useDeleteAppById();

    const handleDeleteApp = (confirmed: boolean) => {
        if (!confirmed) {
            setDeleteDialogIsOpen(false);
            return;
        }

        if (!app._id) return;

        deleteApp(app._id, {
            onSuccess: () => {
                enqueueSnackbar({ variant: 'success', message: 'App deleted successfully' });
                setDeleteDialogIsOpen(false);
                navigate('/apps');
            },
            onError: () => {
                enqueueSnackbar({ variant: 'error', message: 'There was an error deleting this app' });
            },
        });
    };

    return (
        <EditFormSection title="Details" description="Name, description, maintainers, GitHub source, and visibility.">
            <Box sx={{ maxWidth: 720, pb: 5 }}>
                <EditFormField label="Name" required>
                    <TextField
                        fullWidth
                        size="medium"
                        value={app.name || ''}
                        onChange={(event) => updateAppField('name', event.target.value)}
                        placeholder="Name of application"
                        required
                    />
                </EditFormField>

                <EditFormField
                    label="Description Override"
                    helperText="Normally pulled from the GitHub repo description. Enter here to override."
                >
                    <TextField
                        fullWidth
                        size="medium"
                        multiline
                        minRows={3}
                        value={app.desc_override || ''}
                        onChange={(event) => updateAppField('desc_override', event.target.value)}
                        placeholder="Leave empty to use the GitHub repo description"
                    />
                </EditFormField>

                <EditFormField label="Maintainers" helperText="Users maintaining this app on brainlife.">
                    <AppMaintainersEditor
                        adminIds={app.admins || []}
                        onAddMaintainer={addMaintainer}
                        onRemoveMaintainer={removeMaintainer}
                    />
                </EditFormField>

                <EditFormField label="Avatar">
                    <Stack spacing={1.5}>
                        <TextField
                            fullWidth
                            size="medium"
                            value={app.avatar || ''}
                            onChange={(event) => updateAppField('avatar', event.target.value.trim())}
                            placeholder="Image URL of application avatar"
                        />
                        {app.avatar && (
                            <Avatar
                                src={app.avatar}
                                alt={app.name}
                                variant="rounded"
                                sx={{ width: 120, height: 120, border: '1px solid', borderColor: 'divider' }}
                            />
                        )}
                    </Stack>
                </EditFormField>

                <EditFormField
                    label="Projects"
                    helperText="If a private project is selected, only members of the project can access this app."
                >
                    <AppProjectsEditor
                        projectIds={(app.projects || [])
                            .map((project) =>
                                typeof project === 'string' ? project : (project as { _id?: string })._id || ''
                            )
                            .filter(Boolean)}
                        onChange={setProjects}
                    />
                </EditFormField>

                <EditFormField label="Source Code" required>
                    <Stack spacing={2} sx={textFieldSx}>
                        <TextField
                            fullWidth
                            size="medium"
                            value={app.github || ''}
                            onChange={(event) => updateAppField('github', event.target.value.trim())}
                            placeholder="github-org/app-name"
                            required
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
                            appRepo={app.github || ''}
                            selectedGithubBranch={app.github_branch || ''}
                            onSelectGithubBranch={(branch) => updateAppField('github_branch', branch)}
                        />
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
                </EditFormField>

                <EditFormField label="Deprecated By" showDivider={!app._id}>
                    <Box sx={textFieldSx}>
                        <AppDeprecatedBySearch
                            currentAppId={app._id}
                            value={getId(app.deprecated_by)}
                            onChange={(appId) => updateAppField('deprecated_by', appId)}
                        />
                    </Box>
                </EditFormField>

                {app._id && (
                    <>
                        <EditFormField
                            label="Removed"
                            helperText="This app won't be listed as available, but users can still find it through a direct URL or DOI."
                        >
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={!!app.removed}
                                        onChange={(event) => updateAppField('removed', event.target.checked)}
                                    />
                                }
                                label="Mark as removed"
                                sx={{ ml: 0 }}
                            />
                        </EditFormField>

                        <EditFormField
                            label="Delete App"
                            helperText="Permanently delete this app. This action cannot be undone."
                            showDivider={false}
                        >
                            <ConfirmationDialog
                                isOpen={deleteDialogIsOpen}
                                onClose={handleDeleteApp}
                                title="Are you sure you want to delete this app?"
                                modalContent="This action cannot be undone."
                                cancelButtonText="Cancel"
                                okButtonText="Delete"
                                isLoading={isDeletingApp}
                            />
                            <Button
                                color="error"
                                variant="contained"
                                disableElevation
                                onClick={() => setDeleteDialogIsOpen(true)}
                            >
                                <Trash2 size={14} style={{ marginRight: '4px' }} />
                                Delete app
                            </Button>
                        </EditFormField>
                    </>
                )}
            </Box>
        </EditFormSection>
    );
}

export default AppSettingsDetails;
