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
import type { BossDBSelectedChannel } from '../hooks/useBossDBTableState';

function BossDBCopyToProjectButton({ selectedChannels }: { selectedChannels: BossDBSelectedChannel[] }) {
    const navigate = useNavigate();
    const registerVirtualDatasets = useRegisterVirtualDatasets();
    const { auth, refreshJwt } = useAuth();
    const { mutateAsync: createProject, isPending: createProjectIsPending } = useCreateProject({
        userId: auth.payload.sub?.toString(),
        refreshJwt,
    });
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const isPending = createProjectIsPending || registerVirtualDatasets.isPending;
    const missingCollection = selectedChannels.some((item) => !item.collection);

    const handleClose = () => {
        if (isPending) return;
        setAnchorEl(null);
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
            enqueueSnackbar(getCopyErrorMessage(error), { variant: 'error' });
        }
    };

    const handleCopyToExistingProject = async (project: IProject) => {
        try {
            await registerChannels(project._id, false);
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

export default BossDBCopyToProjectButton;
