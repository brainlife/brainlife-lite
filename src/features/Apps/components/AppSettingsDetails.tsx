import ConfirmationDialog from '@/components/ConfirmationDialog';
import EditFormSection from '@/components/Layout/EditFormSection';
import PageSection from '@/components/Layout/PageSection';
import SelectGithubRepoBranch from '@/components/SelectGithubRepoBranch';
import UsersSelector from '@/components/selectors/UsersSelector';
import { AppEditApi } from '@/features/Apps/hooks/useAppEdit';
import useDeleteAppById from '@/hooks/useDeleteAppById';
import { userQueries } from '@/hooks/userQueries';
import { getId } from '@/utils/common';
import { Alert, Avatar, Box, Button, Checkbox, FormControlLabel, Link, Stack, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppDeprecatedBySearch from './AppDeprecatedBySearch';
import AppProjectsEditor from './AppProjectsEditor';

function AppSettingsDetails({ editForm }: { editForm: AppEditApi }) {
    const { draft, updateAppField, setProjects } = editForm;
    const { app } = draft;
    const { data: usersData, isLoading: isLoadingUsers } = useQuery(userQueries.byIds.ids([], true));
    const selectedMaintainers = useMemo(() => {
        const maintainerIdSet = new Set(app.admins ?? []);
        return (usersData?.profiles ?? []).filter((user) => user.sub != null && maintainerIdSet.has(String(user.sub)));
    }, [app.admins, usersData?.profiles]);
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
                <PageSection>
                    <Stack spacing={2} mt={1}>
                        <TextField
                            fullWidth
                            size="medium"
                            label="Name"
                            value={app.name || ''}
                            onChange={(event) => updateAppField('name', event.target.value)}
                            placeholder="Name of application"
                            required
                        />
                        <TextField
                            fullWidth
                            size="medium"
                            multiline
                            minRows={3}
                            label="Description override"
                            value={app.desc_override || ''}
                            onChange={(event) => updateAppField('desc_override', event.target.value)}
                            placeholder="Leave empty to use the GitHub repo description"
                            helperText="Normally pulled from the GitHub repo description. Enter here to override."
                        />
                        <TextField
                            fullWidth
                            size="medium"
                            label="Avatar"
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
                title="Maintainers"
                description="Users maintaining this app on brainlife."
                showDivider={false}
            >
                <PageSection>
                    <UsersSelector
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
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Projects"
                description="Leave this empty to make this app available to all projects. If a private project is selected, only members of the project can access this app."
                showDivider={false}
            >
                <PageSection>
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
                <PageSection>
                    <Stack spacing={2} mt={1}>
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
                title="Deprecated by"
                description="Point users to the app that replaces this one."
                showDivider={false}
            >
                <PageSection>
                    <AppDeprecatedBySearch
                        currentAppId={app._id}
                        value={getId(app.deprecated_by)}
                        onChange={(appId) => updateAppField('deprecated_by', appId)}
                    />
                </PageSection>
            </EditFormSection>

            {app._id && (
                <EditFormSection
                    title="Removed"
                    description="This app won't be listed as available, but users can still find it through a direct URL or DOI."
                    showDivider={false}
                >
                    <PageSection>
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
                    </PageSection>
                </EditFormSection>
            )}

            {app._id && (
                <EditFormSection
                    title="Delete app"
                    description="Permanently delete this app. This action cannot be undone."
                    showDivider={false}
                >
                    <PageSection>
                        <ConfirmationDialog
                            isOpen={deleteDialogIsOpen}
                            onClose={handleDeleteApp}
                            title="Are you sure you want to delete this app?"
                            modalContent="This action cannot be undone."
                            cancelButtonText="Cancel"
                            okButtonText="Delete"
                            isLoading={isDeletingApp}
                        />
                        <Box>
                            <Button
                                color="error"
                                variant="contained"
                                startIcon={<Trash2 size={16} />}
                                onClick={() => setDeleteDialogIsOpen(true)}
                            >
                                Delete app
                            </Button>
                        </Box>
                    </PageSection>
                </EditFormSection>
            )}
        </>
    );
}

export default AppSettingsDetails;
