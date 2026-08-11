import ButtonDeleteTask from '@/components/ButtonDeleteTask';
import ButtonRerunTask from '@/components/ButtonRerunTask';
import ButtonStopTask from '@/components/ButtonStopTask';
import DatatypeFetcher from '@/components/DatatypeFetcher';
import TaskStatusIcon from '@/components/TaskStatusIcon';
import useGetTaskEvents from '@/hooks/useGetTaskEvents';
import useShowTaskActions from '@/hooks/useShowTaskActions';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { getId } from '@/utils/common';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Step,
    StepLabel,
    Stepper,
    Typography,
} from '@mui/material';
import { ChevronDown, Loader } from 'lucide-react';
import { useMemo } from 'react';
import SidePanelTaskSetupInputTaskActions from './SidePanelTaskSetupInputTaskActions';

function SidePanelTaskSetupInputTask({ task, defaultExpanded = false }: { task: ITask; defaultExpanded?: boolean }) {
    const { data } = useGetTaskEvents(task._id);
    const taskEvents = data || [];
    const stagedOutputs = task.config?._outputs || [];
    const { shouldShowRemoveButton, shouldShowRerunButton, shouldShowStopButton } = useShowTaskActions(task.status);

    const taskName = useMemo(() => {
        let taskName = '';
        if (task.name === undefined) {
            taskName = '';
        } else if (task.name.includes('(v)')) {
            const withoutValidator = task.name.replace('(v)', '');
            taskName = `From ${withoutValidator}`;
        } else {
            taskName = task.name;
        }

        return taskName;
    }, [task.name]);

    return (
        <Accordion
            key={task._id}
            sx={{ minHeight: '0px' }}
            disableGutters
            variant="outlined"
            defaultExpanded={defaultExpanded}
        >
            <AccordionSummary
                sx={{ minHeight: '0px', paddingX: '8px' }}
                slotProps={{ content: { sx: { marginY: '8px' } } }}
                expandIcon={<ChevronDown />}
                component="div"
            >
                <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
                    <Box sx={{ marginRight: '4px', display: 'flex', alignItems: 'center' }}>
                        <TaskStatusIcon status={task.status} />
                    </Box>
                    <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography variant="body2" sx={{ fontSize: '9px', color: 'gray', marginLeft: '4px' }}>
                                {taskName}
                            </Typography>
                        </Box>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', marginRight: '4px' }}>
                        {shouldShowRerunButton && <ButtonRerunTask taskId={task._id} />}
                        {shouldShowStopButton && <ButtonStopTask taskId={task._id} />}
                        {shouldShowRemoveButton && (
                            <ButtonDeleteTask
                                sx={{ marginLeft: '4px' }}
                                taskId={task._id}
                                instanceId={task.instance_id}
                            />
                        )}
                    </Box>
                </Box>
            </AccordionSummary>
            <AccordionDetails>
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Box>
                        {stagedOutputs.map((stagedOutput) => (
                            <Box key={stagedOutput.id} sx={{ marginBottom: '0.4rem' }}>
                                {stagedOutputs.length > 1 && (
                                    <Box sx={{ marginBottom: '4px' }}>
                                        <DatatypeFetcher
                                            key={stagedOutput.id}
                                            size="md"
                                            datatypeId={getId(stagedOutput.datatype)}
                                            datatypeTags={stagedOutput.datatype_tags}
                                        />
                                    </Box>
                                )}
                                <SidePanelTaskSetupInputTaskActions
                                    datasetId={stagedOutput.dataset_id}
                                    taskId={task._id}
                                    output={stagedOutput}
                                />
                            </Box>
                        ))}
                    </Box>
                    <Box>
                        <Typography variant="caption">History</Typography>
                        <Stepper
                            orientation="vertical"
                            sx={{
                                '.MuiStepConnector-root': { marginLeft: '10px' },
                                maxHeight: '300px',
                                overflow: 'hidden',
                                overflowY: 'auto',
                                scrollbarColor: 'lightgray white',
                            }}
                            nonLinear
                            activeStep={taskEvents.length - 1}
                        >
                            {taskEvents.map((taskEvent) => {
                                const parsedDate = new Date(taskEvent.date || '');

                                return (
                                    <Step key={taskEvent._id}>
                                        <StepLabel
                                            slots={{
                                                stepIcon: () =>
                                                    // We dont want a moving loader since its technically a snapshot
                                                    taskEvent.status === ETaskStatus.RUNNING ? (
                                                        <Box sx={{ width: '20px', height: '20px' }}>
                                                            <Loader size={20} />
                                                        </Box>
                                                    ) : (
                                                        <TaskStatusIcon status={taskEvent.status} />
                                                    ),
                                            }}
                                            slotProps={{
                                                stepIcon: { sx: { width: '20px', height: '20px' } },
                                            }}
                                        >
                                            <Typography
                                                variant="caption"
                                                sx={{ display: 'block', lineHeight: 'normal', fontSize: '10px' }}
                                            >
                                                {taskEvent.status_msg}
                                            </Typography>
                                            <Typography
                                                variant="caption"
                                                sx={{ display: 'block', color: 'muted', fontSize: '10px' }}
                                            >
                                                {parsedDate.toLocaleString()}
                                            </Typography>
                                        </StepLabel>
                                    </Step>
                                );
                            })}
                        </Stepper>
                    </Box>
                </Box>
            </AccordionDetails>
        </Accordion>
    );
}

export default SidePanelTaskSetupInputTask;
