import useGetInstanceById from '@/hooks/useGetInstanceById';
import useGetProjectById from '@/hooks/useGetProjectById';
import { ITask } from '@/models/Instance.model';
import { Box, IconButton, Skeleton, Stepper, Typography } from '@mui/material';
import { Bot, XIcon } from 'lucide-react';
import { memo, useContext, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import useGetInstancesAndAppTasksFromGroupId from '../hooks/useGetInstancesAndAppTasksFromGroupId';
import SidePanelTask from './SidePanelTask';
import { SidePanelActionsContext } from '../Contexts/SidePanelContext';

function SidePanelContents({
    selectedTask,
    onCloseSidePanel,
}: {
    selectedTask: ITask | undefined;
    onCloseSidePanel: () => void;
}) {
    const context = useContext(SidePanelActionsContext);
    useEffect(() => {
        if (context?.expanded && !selectedTask) {
            context.close();
        } else if (!context?.expanded && selectedTask) {
            context?.open();
        }
    }, [context, selectedTask]);

    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { data: instancesTasks } = useGetInstancesAndAppTasksFromGroupId(data?.group_id);

    const appTasks = useMemo(() => {
        const foundInstanceTasks = instancesTasks?.pipeline.find(
            (instanceTasks) => instanceTasks.instance._id === selectedTask?.instance_id
        );
        if (!foundInstanceTasks) return [];
        return foundInstanceTasks.tasks;
    }, [instancesTasks?.pipeline, selectedTask?.instance_id]);

    const { data: instance, isLoading: getInstanceIsLoading } = useGetInstanceById(selectedTask?.instance_id ?? '');
    const ruleSubject = instance?.config?.rule_subject;
    const ruleSession = instance?.config?.rule_session;

    if (getInstanceIsLoading) {
        return (
            <Box sx={{ width: '100%', padding: '1rem' }}>
                <Skeleton height="60px" width="100%" />
                <Box sx={{ margin: '1rem 0', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                    <Box sx={{ display: 'flex', width: '100%' }}>
                        <Skeleton sx={{ marginRight: '1rem' }} variant="circular" width="40px" height="40px" />
                        <Skeleton height="40px" width="80%" />
                    </Box>
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                </Box>
                <Box sx={{ margin: '1rem 0', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                    <Box sx={{ display: 'flex', width: '100%' }}>
                        <Skeleton sx={{ marginRight: '1rem' }} variant="circular" width="40px" height="40px" />
                        <Skeleton height="40px" width="80%" />
                    </Box>
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                </Box>
                <Box sx={{ margin: '1rem 0', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                    <Box sx={{ display: 'flex', width: '100%' }}>
                        <Skeleton sx={{ marginRight: '1rem' }} variant="circular" width="40px" height="40px" />
                        <Skeleton height="40px" width="80%" />
                    </Box>
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{ paddingX: '1rem', width: '100%', height: '100%', overflowY: 'auto' }}>
            <Box style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0' }}>
                <Box>
                    {(ruleSubject || ruleSession) && (
                        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }} color="primary">
                            <Bot style={{ marginRight: '8px' }} size={20} />
                            {ruleSubject} {ruleSession ? `/ ${ruleSession}` : ''}
                        </Typography>
                    )}
                </Box>
                <Box>
                    <IconButton onClick={() => onCloseSidePanel()}>
                        <XIcon color="red" size={18} />
                    </IconButton>
                </Box>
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
                {appTasks.map((appTask, index) => {
                    return (
                        <SidePanelTask
                            key={appTask?._id || index}
                            isSelected={selectedTask?._id === appTask?._id}
                            appTask={appTask}
                        />
                    );
                })}
            </Stepper>
        </Box>
    );
}

const Memoized = memo(SidePanelContents);
export default Memoized;
