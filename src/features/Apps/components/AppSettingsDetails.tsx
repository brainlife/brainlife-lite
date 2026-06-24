import SelectGithubBranch from '@/components/SelectGithubBranch';
import { AppEditFormApi } from '@/features/Apps/hooks/useAppEditForm';
import {
    Alert,
    Avatar,
    Box,
    Checkbox,
    Divider,
    FormControlLabel,
    InputAdornment,
    Link,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import AppDeprecatedBySearch from './AppDeprecatedBySearch';
import AppMaintainersEditor from './AppMaintainersEditor';
import AppProjectsEditor from './AppProjectsEditor';
import AppSettingsFieldRow from './AppSettingsFieldRow';
import AppSettingsSection from './AppSettingsSection';

const textFieldSx = { maxWidth: 560 };

function AppSettingsDetails({ editForm }: { editForm: AppEditFormApi }) {
    const { draft, updateAppField, addMaintainer, removeMaintainer, setProjects, setDeprecatedByApp } = editForm;
    const { app } = draft;
    const showMainBranchWarning = app.github_branch === 'master' || app.github_branch === 'main';

    return (
        <AppSettingsSection
            title="Details"
            description="Name, description, maintainers, GitHub source, and visibility."
            spacing={1}
        >
            <Divider />

            <Box sx={{ maxWidth: 720, pb: 5 }}>
                <AppSettingsFieldRow label="Name" required isFirst>
                    <TextField
                        fullWidth
                        size="medium"
                        value={app.name || ''}
                        onChange={(event) => updateAppField('name', event.target.value)}
                        placeholder="Name of application"
                        required
                        sx={textFieldSx}
                    />
                </AppSettingsFieldRow>

                <AppSettingsFieldRow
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
                        sx={textFieldSx}
                    />
                </AppSettingsFieldRow>

                <AppSettingsFieldRow label="Maintainers" helperText="Users maintaining this app on brainlife.">
                    <AppMaintainersEditor
                        adminIds={app.admins || []}
                        onAddMaintainer={addMaintainer}
                        onRemoveMaintainer={removeMaintainer}
                    />
                </AppSettingsFieldRow>

                <AppSettingsFieldRow label="Avatar">
                    <Stack spacing={1.5} sx={textFieldSx}>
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
                </AppSettingsFieldRow>

                <AppSettingsFieldRow label="Projects">
                    <Box sx={textFieldSx}>
                        <AppProjectsEditor
                            projectIds={(app.projects || [])
                                .map((project) =>
                                    typeof project === 'string' ? project : (project as { _id?: string })._id || ''
                                )
                                .filter(Boolean)}
                            onChange={setProjects}
                        />
                    </Box>
                </AppSettingsFieldRow>

                <AppSettingsFieldRow label="Source Code" required>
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
                </AppSettingsFieldRow>

                <AppSettingsFieldRow label="Deprecated By" showDivider={!app._id} isLast={!app._id}>
                    <Box sx={textFieldSx}>
                        <AppDeprecatedBySearch
                            currentAppId={app._id}
                            value={app.deprecated_by}
                            onChange={setDeprecatedByApp}
                        />
                    </Box>
                </AppSettingsFieldRow>

                {app._id && (
                    <AppSettingsFieldRow
                        label="Removed"
                        helperText="This app won't be listed as available, but users can still find it through a direct URL or DOI."
                        showDivider={false}
                        isLast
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
                    </AppSettingsFieldRow>
                )}
            </Box>
        </AppSettingsSection>
    );
}

export default AppSettingsDetails;
