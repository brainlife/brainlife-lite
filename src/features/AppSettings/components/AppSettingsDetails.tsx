import { useAuth } from '@/app/AuthContext';
import ConfirmationDialog from '@/ui/ConfirmationDialog';
import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import SelectGithubRepoBranch from '@/domains/app/SelectGithubRepoBranch';
import UsersSelector from '@/domains/user/UsersSelector';
import { AppEditApi } from '@/features/AppSettings/hooks/useAppEdit';
import useDeleteAppById from '@/domains/app/useDeleteAppById';
import { userQueries } from '@/domains/user/userQueries';
import { getId } from '@/lib/mongoId';
import {
    Alert,
    Avatar,
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    FormHelperText,
    FormLabel,
    Link,
    Stack,
    TextField,
} from '@mui/material';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useId, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppDeprecatedBySearch from './AppDeprecatedBySearch';
import AppProjectsEditor from './AppProjectsEditor';

function AppSettingsDetails({ editForm }: { editForm: AppEditApi }) {
    const { draft, updateAppField, setProjects } = editForm;
    const { app } = draft;
    const maintainerIds = app.admins ?? [];
    const { data: usersData, isLoading: isLoadingUsers } = useQuery({
        ...userQueries.byIds.ids(maintainerIds, false),
        placeholderData: keepPreviousData,
    });
    const selectedMaintainers = useMemo(() => {
        const maintainerIdSet = new Set(app.admins ?? []);
        return (usersData?.profiles ?? []).filter((user) => user.sub != null && maintainerIdSet.has(String(user.sub)));
    }, [app.admins, usersData?.profiles]);
    const showMainBranchWarning = app.github_branch === 'master' || app.github_branch === 'main';
    const nameId = useId();
    const descriptionId = useId();
    const projectsId = useId();
    const avatarId = useId();
    const maintainersId = useId();
    const removedId = useId();
    const [deleteDialogIsOpen, setDeleteDialogIsOpen] = useState(false);
    const navigate = useNavigate();
    const { auth } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: deleteApp, isPending: isDeletingApp } = useDeleteAppById(auth.payload.sub?.toString());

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
                navigate('/apps?scope=mine');
            },
            onError: () => {
                enqueueSnackbar({ variant: 'error', message: 'There was an error deleting this app' });
            },
        });
    };

    return (
        <>
            <EditFormSection
                title="Details"
                description="Name, description, and avatar shown for this app."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <FormLabel htmlFor={nameId} required>
                        Name
                    </FormLabel>
                    <TextField
                        id={nameId}
                        fullWidth
                        size="medium"
                        value={app.name || ''}
                        onChange={(event) => updateAppField('name', event.target.value)}
                        placeholder="Name of application"
                        required
                    />
                    <Box>
                        <FormLabel htmlFor={descriptionId}>Description override</FormLabel>
                        <FormHelperText sx={{ mx: 0, lineHeight: 'normal' }}>
                            Normally pulled from the GitHub repo description. Enter here to override.
                        </FormHelperText>
                    </Box>
                    <TextField
                        id={descriptionId}
                        fullWidth
                        size="medium"
                        multiline
                        minRows={3}
                        value={app.desc_override || ''}
                        onChange={(event) => updateAppField('desc_override', event.target.value)}
                        placeholder="Leave empty to use the GitHub repo description"
                    />
                    <FormLabel htmlFor={avatarId}>Avatar</FormLabel>
                    <Stack spacing={1}>
                        <TextField
                            id={avatarId}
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
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Access"
                description="Who can edit this app, and which projects can use it."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <FormLabel htmlFor={maintainersId}>Maintainers</FormLabel>
                    <UsersSelector
                        id={maintainersId}
                        size="medium"
                        placeholder="add maintainers..."
                        isLoading={isLoadingUsers}
                        selectedUsers={selectedMaintainers}
                        onSelectedUsersChange={(users) =>
                            updateAppField(
                                'admins',
                                users.flatMap((user) => (user.sub != null ? [String(user.sub)] : []))
                            )
                        }
                    />
                    <Box>
                        <FormLabel htmlFor={projectsId}>Projects</FormLabel>
                        <FormHelperText sx={{ mx: 0, lineHeight: 'normal' }}>
                            Restrict access to this app to selected projects. Leave empty to make it available to all
                            users.
                        </FormHelperText>
                    </Box>
                    <AppProjectsEditor
                        projectIds={(app.projects || [])
                            .map((project) =>
                                typeof project === 'string' ? project : (project as { _id?: string })._id || ''
                            )
                            .filter(Boolean)}
                        onChange={setProjects}
                    />
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Source code"
                description="GitHub repository and branch or tag for this app."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <FormLabel required>Repository</FormLabel>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <SelectGithubRepoBranch
                            repo={app.github || ''}
                            branch={app.github_branch || ''}
                            onRepoChange={(github) => updateAppField('github', github.trim())}
                            onBranchChange={(githubBranch) => updateAppField('github_branch', githubBranch)}
                            placeholder="github-org/app-name"
                            branchLabel="Github Branch or Tag"
                            required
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
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Deprecated"
                description="Point users to a replacement, hide this app from listings, or delete it."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <Box>
                        <FormLabel>Replacement app</FormLabel>
                        <FormHelperText sx={{ mx: 0, lineHeight: 'normal' }}>
                            This app has been deprecated by another app.
                        </FormHelperText>
                    </Box>
                    <AppDeprecatedBySearch
                        currentAppId={app._id}
                        value={getId(app.deprecated_by)}
                        onChange={(appId) => updateAppField('deprecated_by', appId)}
                    />
                    {app._id && (
                        <>
                            <Box>
                                <FormLabel htmlFor={removedId}>Removed</FormLabel>
                                <FormHelperText sx={{ mx: 0, lineHeight: 'normal' }}>
                                    This app won't be listed as available, but users can still find it through a direct
                                    URL or DOI.
                                </FormHelperText>
                            </Box>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        id={removedId}
                                        checked={!!app.removed}
                                        onChange={(event) => updateAppField('removed', event.target.checked)}
                                    />
                                }
                                label="Mark as removed"
                                sx={{ ml: 0 }}
                            />
                            <FormLabel>Delete app</FormLabel>
                            <Box>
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
                                    startIcon={<Trash2 size={16} />}
                                    onClick={() => setDeleteDialogIsOpen(true)}
                                >
                                    Delete app
                                </Button>
                            </Box>
                        </>
                    )}
                </PageSection>
            </EditFormSection>
        </>
    );
}

export default AppSettingsDetails;
