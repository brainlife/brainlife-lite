import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import useGetInstanceAndTasksFromId from '@/features/ProjectProcessingPlayground/hooks/useGetInstanceAndTasksById';
import { ETaskStatus } from '@/models/Instance.model';
import {
    getSecondaryTasksForAppTask,
    getStagingTasksForAppTask,
    isSecondaryTaskServiceName,
} from '@/utils/Task.helpers';
import { Box, IconButton, Skeleton, Stepper, Typography } from '@mui/material';
import { Bot, XIcon } from 'lucide-react';
import { useMemo } from 'react';
import TaskStep from './TaskStep';
import { EDefaultBrainlifeServices } from '@/features/ProjectProcessingPlayground/ProjectProcessingPlayground.types';

function SidePanelContents({
    selectedTask,
    onCloseSidePanel,
}: {
    selectedTask: IFlowchartTask | undefined;
    onCloseSidePanel: () => void;
}) {
    const { data, isLoading } = useGetInstanceAndTasksFromId(selectedTask?.instance_id);
    const ruleSubject = data?.instance.config?.rule_subject;
    const ruleSession = data?.instance.config?.rule_session;

    const taskGroups: {
        stagingTasks: IFlowchartTask[]; // multiple data objects could be staged
        appTask: IFlowchartTask; // the main task running the app
        secondaryTasks: IFlowchartTask[]; // validator task, archiver tasks, secondary data generation tasks, etc etc
    }[] = useMemo(() => {
        return (data?.tasks || [])
            .filter(
                (
                    task // we only want app tasks
                ) =>
                    task.status !== ETaskStatus.REMOVED &&
                    task.service !== EDefaultBrainlifeServices.APPSTAGE &&
                    !isSecondaryTaskServiceName(task.service || '')
            )
            .sort((a, b) => new Date(a.start_date || '').valueOf() - new Date(b.start_date || '').valueOf())
            .map((task) => {
                return {
                    stagingTasks: getStagingTasksForAppTask(task, data?.tasks || []),
                    appTask: task,
                    secondaryTasks: getSecondaryTasksForAppTask(task, data?.tasks || []),
                };
            });
    }, [data?.tasks]);

    console.log({ taskGroups });

    if (isLoading) {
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
        <Box
            sx={{
                width: '100%',
                height: '100%',
                overflow: 'hidden',
                paddingLeft: '1rem',
            }}
        >
            <Box sx={{ width: '100%', height: '100%', overflowY: 'auto' }}>
                <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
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
                <Stepper orientation="vertical" activeStep={2} nonLinear sx={{ width: '100%' }}>
                    {taskGroups.map(({ appTask, secondaryTasks, stagingTasks }, index) => {
                        const numTotalTasks = 1 + stagingTasks.length + secondaryTasks.length;
                        const stepString = numTotalTasks > 1 ? `(${stagingTasks.length + 1}/${numTotalTasks})` : '';

                        return (
                            <TaskStep
                                key={appTask?._id || index}
                                isSelected={selectedTask?._id === appTask?._id}
                                appTask={appTask}
                                secondaryTasks={secondaryTasks}
                                stagingTasks={stagingTasks}
                            />
                        );
                    })}
                    {/* <TaskStep
                        taskName="FSL Anat (T1)"
                        defaultExpanded={false}
                        status="success"
                        branchName="brainlife/app-fsl-anat"
                        version="v1.1"
                    />
                    <TaskStep
                        taskName="FreeSurfer 7.3.2"
                        defaultExpanded={false}
                        status="success"
                        branchName="brainlife/app-freesurfer"
                        version="7.3.2"
                    />
                    <TaskStep
                        taskName="Multi-Atlas Transfer Tool"
                        defaultExpanded={true}
                        status="in-progress"
                        branchName="bacaron/multiatlastt"
                        version="0.0.10"
                    /> */}
                </Stepper>
            </Box>
        </Box>
    );
}

export default SidePanelContents;
