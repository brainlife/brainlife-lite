import CopyToProjectForm from '@/components/CopyToProjectForm';
import useCopyDatasetsToProject from '@/hooks/useCopyDatasetsToProject';
import useCreateProject from '@/hooks/useCreateProject';
import { IProject } from '@/models/Project.model';
import { Button, ButtonOwnProps, IconButton, Popover, Tooltip } from '@mui/material';
import axios from 'axios';
import { Copy } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

function CopyDatasetsToProjectButton({
    datasetIds,
    iconButton = false,
    children,
    disabled,
    ...buttonProps
}: {
    datasetIds: string[];
    iconButton?: boolean;
} & Omit<ButtonOwnProps, 'onClick'>) {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const { mutateAsync: copyDatasetsToProject, isPending: copyDatasetsIsPending } = useCopyDatasetsToProject();
    const { mutateAsync: createProject, isPending: createProjectIsPending } = useCreateProject();
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

    const tooltipTitle = iconButton ? 'Copy to another project' : 'Copy data to project';
    const isDisabled = disabled || datasetIds.length === 0;
    const isPending = copyDatasetsIsPending || createProjectIsPending;
    const popoverHorizontal = iconButton ? 'right' : 'left';
    const pendingLabel = createProjectIsPending ? 'Creating...' : 'Copying...';

    const handleClose = () => {
        if (isPending) return;
        setAnchorEl(null);
    };

    const showCopyError = (error: unknown) => {
        const response = axios.isAxiosError<{ message?: string; errors?: string[] }>(error)
            ? error.response?.data
            : undefined;
        enqueueSnackbar(response?.message || response?.errors?.join(', ') || 'There was an error adding data', {
            variant: 'error',
        });
    };

    const completeCopy = async (projectToCopyTo: string, createdProject: boolean) => {
        await copyDatasetsToProject({ datasetIds, projectToCopyTo });
        let successMessage = 'Dataset(s) copied';
        if (createdProject) {
            successMessage = 'Project created and data copied';
        } else if (datasetIds.length === 1) {
            successMessage = 'Dataset copied';
        }
        enqueueSnackbar(successMessage, { variant: 'success' });
        setAnchorEl(null);
        if (createdProject) {
            navigate(`/projects/${projectToCopyTo}/data`);
        }
    };

    const handleCopyToNewProject = async ({ name, desc }: { name: string; desc: string }) => {
        try {
            const newProject = await createProject({ name, desc });
            if (!newProject._id) return;
            await completeCopy(newProject._id, true);
        } catch (error) {
            showCopyError(error);
        }
    };

    const handleCopyToExistingProject = async (project: IProject) => {
        try {
            await completeCopy(project._id, false);
        } catch (error) {
            showCopyError(error);
        }
    };

    return (
        <>
            <Tooltip title={tooltipTitle}>
                {iconButton ? (
                    <span>
                        <IconButton
                            size="medium"
                            aria-label={tooltipTitle}
                            disabled={isDisabled}
                            onClick={(event) => setAnchorEl(event.currentTarget)}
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
                        onClick={(event) => setAnchorEl(event.currentTarget)}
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
                anchorOrigin={{ vertical: 'bottom', horizontal: popoverHorizontal }}
                transformOrigin={{ vertical: 'top', horizontal: popoverHorizontal }}
            >
                <CopyToProjectForm
                    omitProjectId={projectId}
                    pending={isPending}
                    pendingLabel={pendingLabel}
                    onCancel={handleClose}
                    onCopyToNewProject={handleCopyToNewProject}
                    onCopyToExistingProject={handleCopyToExistingProject}
                    sx={{ p: '1rem', width: 300 }}
                />
            </Popover>
        </>
    );
}

export default CopyDatasetsToProjectButton;
