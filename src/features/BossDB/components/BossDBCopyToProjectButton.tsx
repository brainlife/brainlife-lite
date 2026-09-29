import CopyToProjectForm from '@/components/CopyToProjectForm';
import { useRegisterVirtualDatasets } from '@/hooks/useRegisterVirtualDatasets';
import useCreateProject from '@/hooks/useCreateProject';
import { IProject } from '@/models/Project.model';
import { Button, Popover, Tooltip } from '@mui/material';
import axios from 'axios';
import { Copy } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { BossDBSelectedChannel } from '../hooks/useBossDBTableState';

function BossDBCopyToProjectButton({ selectedChannels }: { selectedChannels: BossDBSelectedChannel[] }) {
    const navigate = useNavigate();
    const registerVirtualDatasets = useRegisterVirtualDatasets();
    const { mutateAsync: createProject, isPending: createProjectIsPending } = useCreateProject();
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const isPending = createProjectIsPending || registerVirtualDatasets.isPending;
    const missingCollection = selectedChannels.some((item) => !item.collection);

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

    const registerChannels = async (projectToCopyTo: string, createdProject: boolean) => {
        const groups = new Map<string, { experiment: string; channel: string }[]>();
        selectedChannels.forEach((item) => {
            const channels = groups.get(item.collection) ?? [];
            channels.push({ experiment: item.experiment, channel: item.channel });
            groups.set(item.collection, channels);
        });
        let count = 0;
        for (const [collection, channels] of groups) {
            const result = await registerVirtualDatasets.mutateAsync({
                provider: 'bossdb',
                project: projectToCopyTo,
                collection,
                channels,
            });
            count += result.count;
        }
        enqueueSnackbar(`${count} BossDB channel${count === 1 ? '' : 's'} available in Project Data`, {
            variant: 'success',
        });
        setAnchorEl(null);
        if (createdProject) navigate(`/projects/${projectToCopyTo}/data`);
    };

    const handleCopyToNewProject = async ({ name, desc }: { name: string; desc: string }) => {
        try {
            const newProject = await createProject({ name, desc });
            if (!newProject._id) return;
            await registerChannels(newProject._id, true);
        } catch (error) {
            showCopyError(error);
        }
    };

    const handleCopyToExistingProject = async (project: IProject) => {
        try {
            await registerChannels(project._id, false);
        } catch (error) {
            showCopyError(error);
        }
    };

    return (
        <>
            <Tooltip title="Add data to project">
                <Button
                    disableElevation
                    size="small"
                    color="primary"
                    variant="contained"
                    startIcon={<Copy size={14} />}
                    disabled={missingCollection || isPending || selectedChannels.length === 0}
                    onClick={(event) => setAnchorEl(event.currentTarget)}
                >
                    Copy {selectedChannels.length} to project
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

export default BossDBCopyToProjectButton;
