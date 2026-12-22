import UserProjectsSelector from './UserProjectsSelector';
import { IProject } from '@/domains/project/Project.model';
import {
    Box,
    Button,
    Divider,
    SxProps,
    TextField,
    Theme,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import { FormEvent, ReactNode, useState } from 'react';
import { toSxArray } from '@/ui/sx.helpers';

function CopyToProjectForm({
    omitProjectId,
    pending = false,
    pendingLabel,
    defaultMode = 'existing',
    defaultName = '',
    defaultDescription = '',
    title,
    onCancel,
    onCopyToNewProject,
    onCopyToExistingProject,
    sx,
    userId,
}: {
    omitProjectId?: string;
    pending?: boolean;
    pendingLabel?: string;
    defaultMode?: 'existing' | 'new';
    defaultName?: string;
    defaultDescription?: string;
    title?: ReactNode;
    onCancel: () => void;
    onCopyToNewProject: (project: { name: string; desc: string }) => void | Promise<void>;
    onCopyToExistingProject: (project: IProject) => void | Promise<void>;
    sx?: SxProps<Theme>;
    userId: string | undefined;
}) {
    const { enqueueSnackbar } = useSnackbar();
    const [selectedProject, setSelectedProject] = useState<IProject>();
    const [mode, setMode] = useState<'existing' | 'new'>(defaultMode);
    const [newProjectName, setNewProjectName] = useState(defaultName);
    const [newProjectDesc, setNewProjectDesc] = useState(defaultDescription);

    const canSubmitNew = newProjectName.trim().length > 0 && newProjectDesc.trim().length > 0;
    const canSubmit = !pending && (mode === 'new' ? canSubmitNew : Boolean(selectedProject));

    const submit = async () => {
        if (!canSubmit) return;

        if (mode === 'new') {
            await onCopyToNewProject({
                name: newProjectName.trim(),
                desc: newProjectDesc.trim(),
            });
            return;
        }

        if (selectedProject) {
            await onCopyToExistingProject(selectedProject);
        }
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        submit().catch((error: unknown) => {
            console.error(error);
            enqueueSnackbar('Unable to copy to project', { variant: 'error' });
        });
    };

    return (
        <Box
            component="form"
            onSubmit={handleSubmit}
            sx={[{ display: 'flex', flexDirection: 'column', gap: 1.5 }, ...toSxArray(sx)]}
        >
            {title === undefined ? (
                <Typography variant="body2">Choose a project to copy this data to</Typography>
            ) : (
                title
            )}
            <ToggleButtonGroup
                exclusive
                fullWidth
                size="small"
                value={mode}
                disabled={pending}
                onChange={(_event, value: 'existing' | 'new' | null) => {
                    if (value) setMode(value);
                }}
                sx={{
                    '& .MuiToggleButton-root': {
                        textTransform: 'none',
                        py: 0.5,
                        fontSize: '0.75rem',
                    },
                }}
            >
                <ToggleButton value="existing">Existing</ToggleButton>
                <ToggleButton value="new">New project</ToggleButton>
            </ToggleButtonGroup>
            {mode === 'new' ? (
                <>
                    <TextField
                        label="Title (required)"
                        value={newProjectName}
                        onChange={(event) => setNewProjectName(event.target.value)}
                        size="small"
                        fullWidth
                        disabled={pending}
                        autoFocus
                        slotProps={{
                            input: { sx: { fontSize: '12px' } },
                            inputLabel: { sx: { fontSize: '12px' } },
                        }}
                    />
                    <TextField
                        label="Description (required)"
                        value={newProjectDesc}
                        onChange={(event) => setNewProjectDesc(event.target.value)}
                        size="small"
                        fullWidth
                        multiline
                        minRows={2}
                        disabled={pending}
                        slotProps={{
                            input: { sx: { fontSize: '12px' } },
                            inputLabel: { sx: { fontSize: '12px' } },
                        }}
                    />
                </>
            ) : (
                <UserProjectsSelector
                    omitProjectFromOptions={omitProjectId}
                    onSelectProject={setSelectedProject}
                    selectedProject={selectedProject}
                    userId={userId}
                />
            )}

            <Divider />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                <Button
                    type="button"
                    onClick={onCancel}
                    variant="outlined"
                    color="error"
                    size="small"
                    sx={{ flex: 1 }}
                    disabled={pending}
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    size="small"
                    sx={{ flex: 1 }}
                    disabled={!canSubmit}
                >
                    {pending ? pendingLabel || 'Submitting...' : 'Submit'}
                </Button>
            </Box>
        </Box>
    );
}

export default CopyToProjectForm;
