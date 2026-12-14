import { useAuth } from '@/app/AuthContext';
import CopyToProjectForm from '@/domains/project/CopyToProjectForm';
import { getCopyErrorMessage } from '@/domains/dataset/Dataset.helpers';
import useCopyDatasetsToProject from '@/domains/dataset/useCopyDatasetsToProject';
import useCreateProject from '@/domains/project/useCreateProject';
import { IProject } from '@/domains/project/Project.model';
import { Button, ButtonOwnProps, IconButton, Popover, Tooltip } from '@mui/material';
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
    const { auth, refreshJwt } = useAuth();
    const { mutateAsync: createProject, isPending: createProjectIsPending } = useCreateProject({
        userId: auth.payload.sub?.toString(),
        refreshJwt,
    });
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
            enqueueSnackbar(getCopyErrorMessage(error), { variant: 'error' });
        }
    };

    const handleCopyToExistingProject = async (project: IProject) => {
        try {
            await completeCopy(project._id, false);
        } catch (error) {
            enqueueSnackbar(getCopyErrorMessage(error), { variant: 'error' });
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
                    userId={auth.payload.sub?.toString()}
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
