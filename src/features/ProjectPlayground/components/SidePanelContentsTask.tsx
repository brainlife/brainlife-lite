import SidePanelTask from '@/features/ProjectProcesses/components/SidePanelTask';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { EBrainlifeServiceName, ETaskStatus } from '@/models/Instance.model';
import { isSecondaryTaskServiceName, isValidatorService } from '@/utils/Task.helpers';
import { Box, IconButton, Skeleton, Stepper, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { XIcon } from 'lucide-react';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import usePlaygroundSidePanelState from '../hooks/usePlaygroundSidePanelState';
import { appQueries } from '@/hooks/appQueries';

function SidePanelContentsTask({ appId }: { appId: string }) {
    const { close } = usePlaygroundSidePanelState();
    const { data: app } = useQuery(appQueries.detail(appId));
    const { playgroundId, projectId } = useParams<{ playgroundId: string; projectId: string }>();
    const {
        data: project,
        isLoading: getProjectIsLoading,
        isError: getProjectIsError,
    } = useQuery(projectQueries.detail(projectId));

    const playground = useMemo(() => {
        if (!playgroundId) return;
        return (project?.pipelines?.playgroundConfig?.playgrounds || []).find(
            (playground) => playground._id === playgroundId
        );
    }, [project?.pipelines?.playgroundConfig?.playgrounds, playgroundId]);

    const {
        data: taskInstanceObj,
        isLoading,
        isError,
    } = useQuery(instanceTasksCompositeQueries.instance.id(playground?.instanceId));

    if (getProjectIsLoading || isLoading) {
        return <Skeleton width="100%" height="100%" sx={{ transform: 'none', transformOrigin: '0 0' }} />;
    }

    if (getProjectIsError || isError) {
        return (
            <Typography variant="body2" color="warning">
                There was an error
            </Typography>
        );
    }

    return (
        <Box sx={{ padding: '1rem', width: '100%', overflow: 'auto' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" color="text.primary">
                    Playground
                </Typography>
                <IconButton onClick={() => close()}>
                    <XIcon size={20} color="red" />
                </IconButton>
            </Box>
            <Stepper
                orientation="vertical"
                nonLinear
                sx={{
                    width: '100%',
                    marginBottom: '3rem',
                    '.MuiStepConnector-root, .MuiStepContent-root': { marginLeft: '14px' },
                }}
            >
                {(taskInstanceObj?.tasks ?? [])
                    .filter((t) => {
                        return (
                            t.status !== ETaskStatus.REMOVED &&
                            t.status !== ETaskStatus.REMOVE_REQUESTED &&
                            !t.follow_task_id &&
                            !isSecondaryTaskServiceName(t.service || '') &&
                            !isValidatorService(t.service || '') &&
                            t.service !== EBrainlifeServiceName.BRAINLIFEAPPSTAGE
                        );
                    })
                    .map((appTask, index) => {
                        return (
                            <SidePanelTask
                                key={appTask?._id || index}
                                isSelected={false} // if a playground is selected, this will just be false
                                appTask={appTask}
                            />
                        );
                    })}
            </Stepper>
        </Box>
    );
}

export default SidePanelContentsTask;
