import UserProjectsSelector from '@/components/UserProjectsSelector';
import useCopyDatasetsToProject from '@/hooks/useCopyDatasetsToProject';
import useCreateProject from '@/hooks/useCreateProject';
import { IProject } from '@/models/Project.model';
import {
    Box,
    Button,
    ButtonOwnProps,
    IconButton,
    Popover,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Tooltip,
    Typography,
} from '@mui/material';
import { Copy } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import axios from 'axios';
import { FormEvent, ReactNode, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

function CopyDatasetsToProjectButton({
    datasetIds,
    iconButton = false,
    tooltipTitle,
    children,
    disabled,
    pending = false,
    contained = false,
    onCopyToProject,
    renderSummary,
    ...buttonProps
}: {
    datasetIds: string[];
    iconButton?: boolean;
    tooltipTitle?: string;
    onCopyToProject?: (args: { projectToCopyTo: string; datasetIds: string[] }) => Promise<void> | void;
    pending?: boolean;
    contained?: boolean;
    renderSummary?: (options: { onClose: () => void; pending: boolean }) => ReactNode;
} & Omit<ButtonOwnProps, 'onClick'>) {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const { mutateAsync: copyDatasetsToProject, isPending: copyDatasetsIsPending } = useCopyDatasetsToProject();
    const { mutateAsync: createProject, isPending: createProjectIsPending } = useCreateProject();
    const [selectedProject, setSelectedProject] = useState<IProject>();
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [mode, setMode] = useState<'existing' | 'new'>('existing');
    const [newProjectName, setNewProjectName] = useState('');
    const [newProjectDesc, setNewProjectDesc] = useState('');

    const resolvedTooltipTitle = tooltipTitle ?? (iconButton ? 'Copy to another project' : 'Copy data to project');
    const hasDatasets = datasetIds.length > 0;
    const isDisabled = disabled || !hasDatasets;
    const isPending = copyDatasetsIsPending || createProjectIsPending || pending;
    const canSubmitNew = newProjectName.trim().length > 0 && newProjectDesc.trim().length > 0;
    const canSubmit = hasDatasets && !isPending && (mode === 'new' ? canSubmitNew : Boolean(selectedProject));
    const popoverHorizontal = iconButton ? 'right' : 'left';

    const resetAndClose = () => {
        setAnchorEl(null);
        setSelectedProject(undefined);
        setMode('existing');
        setNewProjectName('');
        setNewProjectDesc('');
    };

    const handleClose = () => {
        if (isPending) return;
        resetAndClose();
    };

    const handleCopyData = async (event?: FormEvent) => {
        event?.preventDefault();
        if (!canSubmit) return;

        try {
            const shouldNavigateToNewProject = mode === 'new';
            let projectToCopyTo: string | undefined;

            if (mode === 'new') {
                const newProject = await createProject({
                    name: newProjectName.trim(),
                    desc: newProjectDesc.trim(),
                });
                projectToCopyTo = newProject._id;
            } else {
                projectToCopyTo = selectedProject?._id;
            }

            if (!projectToCopyTo) return;

            if (onCopyToProject) {
                await onCopyToProject({ projectToCopyTo, datasetIds });
                resetAndClose();
                if (shouldNavigateToNewProject) {
                    navigate(`/projects/${projectToCopyTo}/data`);
                }
                return;
            }

            await copyDatasetsToProject({ datasetIds, projectToCopyTo });

            let successMessage = 'Dataset(s) copied';
            if (shouldNavigateToNewProject) {
                successMessage = 'Project created and data copied';
            } else if (datasetIds.length === 1) {
                successMessage = 'Dataset copied';
            }
            enqueueSnackbar(successMessage, { variant: 'success' });
            resetAndClose();
            if (shouldNavigateToNewProject) {
                navigate(`/projects/${projectToCopyTo}/data`);
            }
        } catch (error) {
            const response = axios.isAxiosError<{ message?: string; errors?: string[] }>(error)
                ? error.response?.data
                : undefined;
            enqueueSnackbar(response?.message || response?.errors?.join(', ') || 'There was an error adding data', {
                variant: 'error',
            });
        }
    };

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    return (
        <>
            <Tooltip title={resolvedTooltipTitle}>
                {iconButton ? (
                    <span>
                        <IconButton
                            size="medium"
                            aria-label={resolvedTooltipTitle}
                            disabled={isDisabled}
                            onClick={handleClick}
                            sx={buttonProps.sx}
                        >
                            <Copy size={20} />
                        </IconButton>
                    </span>
                ) : (
                    <Button
                        disableElevation
                        size="small"
                        color="primary"
                        variant="contained"
                        startIcon={<Copy size={14} />}
                        disabled={isDisabled}
                        onClick={handleClick}
                        {...buttonProps}
                    >
                        {children}
                    </Button>
                )}
            </Tooltip>
            <Popover
                open={Boolean(anchorEl)}
                anchorEl={anchorEl}
                onClose={handleClose}
                disablePortal={contained}
                anchorOrigin={{ vertical: 'bottom', horizontal: popoverHorizontal }}
                transformOrigin={{ vertical: 'top', horizontal: popoverHorizontal }}
            >
                <Box
                    component="form"
                    onSubmit={handleCopyData}
                    sx={{ p: '1rem', width: 300, display: 'flex', flexDirection: 'column', gap: 1.5 }}
                >
                    <Typography variant="body2">Choose a project to copy this data to</Typography>
                    {renderSummary?.({ onClose: handleClose, pending: isPending })}
                    <ToggleButtonGroup
                        exclusive
                        fullWidth
                        size="small"
                        value={mode}
                        disabled={isPending}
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
                                disabled={isPending}
                                autoFocus
                            />
                            <TextField
                                label="Description (required)"
                                value={newProjectDesc}
                                onChange={(event) => setNewProjectDesc(event.target.value)}
                                size="small"
                                fullWidth
                                multiline
                                minRows={2}
                                disabled={isPending}
                            />
                        </>
                    ) : (
                        <UserProjectsSelector
                            omitProjectFromOptions={projectId}
                            onSelectProject={setSelectedProject}
                            selectedProject={selectedProject}
                        />
                    )}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                        <Button
                            type="button"
                            onClick={handleClose}
                            variant="outlined"
                            color="error"
                            size="small"
                            disableElevation
                            sx={{ flex: 1 }}
                            disabled={isPending}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            disableElevation
                            color="primary"
                            size="small"
                            sx={{ flex: 1 }}
                            disabled={!canSubmit}
                        >
                            {createProjectIsPending && 'Creating...'}
                            {copyDatasetsIsPending && 'Copying...'}
                            {pending && 'Adding...'}
                            {!isPending && 'Submit'}
                        </Button>
                    </Box>
                </Box>
            </Popover>
        </>
    );
}

export default CopyDatasetsToProjectButton;
