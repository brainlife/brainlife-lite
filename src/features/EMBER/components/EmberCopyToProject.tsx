import { useAuth } from '@/app/AuthContext';
import CopyToProjectForm from '@/domains/project/CopyToProjectForm';
import { getCopyErrorMessage } from '@/domains/dataset/Dataset.helpers';
import { useRegisterVirtualDatasets } from '@/domains/dataset/useRegisterVirtualDatasets';
import useCreateProject from '@/domains/project/useCreateProject';
import { IProject } from '@/domains/project/Project.model';
import { Button, Popover, Tooltip } from '@mui/material';
import { Copy } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function EmberCopyToProject({
    selectedAssetIds,
    assetDatatypes,
    identifier,
    version,
    disabled = false,
}: {
    selectedAssetIds: string[];
    assetDatatypes: Record<string, string>;
    identifier: string;
    version: string;
    disabled?: boolean;
}) {
    const navigate = useNavigate();
    const registerVirtualDatasets = useRegisterVirtualDatasets();
    const { auth, refreshJwt } = useAuth();
    const { mutateAsync: createProject, isPending: createProjectIsPending } = useCreateProject({
        userId: auth.payload.sub?.toString(),
        refreshJwt,
    });
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const isPending = createProjectIsPending || registerVirtualDatasets.isPending;

    const handleClose = () => {
        if (isPending) return;
        setAnchorEl(null);
    };

    const registerAssets = async (projectToCopyTo: string, createdProject: boolean) => {
        const result = await registerVirtualDatasets.mutateAsync({
            provider: 'ember',
            project: projectToCopyTo,
            dandiset: identifier,
            version,
            assetIds: selectedAssetIds,
            assetDatatypes,
        });
        const createdCount = result.created?.length ?? 0;
        const existingCount = result.existing?.length ?? 0;
        enqueueSnackbar(
            createdCount > 0
                ? `${createdCount} EMBER asset${createdCount === 1 ? '' : 's'} added to Project Data`
                : `${existingCount || selectedAssetIds.length} selected asset${selectedAssetIds.length === 1 ? ' is' : 's are'} already in that project`,
            { variant: createdCount > 0 ? 'success' : 'info' }
        );
        setAnchorEl(null);
        if (createdProject) navigate(`/projects/${projectToCopyTo}/data`);
    };

    const handleCopyToNewProject = async ({ name, desc }: { name: string; desc: string }) => {
        try {
            const newProject = await createProject({ name, desc });
            if (!newProject._id) return;
            await registerAssets(newProject._id, true);
        } catch (error) {
            enqueueSnackbar(getCopyErrorMessage(error), { variant: 'error' });
        }
    };

    const handleCopyToExistingProject = async (project: IProject) => {
        try {
            await registerAssets(project._id, false);
        } catch (error) {
            enqueueSnackbar(getCopyErrorMessage(error), { variant: 'error' });
        }
    };

    return (
        <>
            <Tooltip title="Add data to project">
                <Button
                    size="small"
                    color="primary"
                    variant="contained"
                    startIcon={<Copy size={14} />}
                    disabled={disabled || !identifier || !version || isPending || selectedAssetIds.length === 0}
                    onClick={(event) => setAnchorEl(event.currentTarget)}
                >
                    Copy {selectedAssetIds.length} to project
                </Button>
            </Tooltip>
            <Popover
                open={Boolean(anchorEl)}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
            >
                <CopyToProjectForm
                    userId={auth.payload.sub?.toString()}
                    pending={isPending}
                    pendingLabel={createProjectIsPending ? 'Creating...' : 'Adding...'}
                    onCancel={handleClose}
                    onCopyToNewProject={handleCopyToNewProject}
                    onCopyToExistingProject={handleCopyToExistingProject}
                    sx={{ p: '1rem', width: 300 }}
                />
            </Popover>
        </>
    );
}

export default EmberCopyToProject;
