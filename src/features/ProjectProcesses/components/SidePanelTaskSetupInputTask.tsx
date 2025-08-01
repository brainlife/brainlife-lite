import ButtonRemoveTask from '@/components/ButtonRemoveTask';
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
    Button,
    Step,
    StepLabel,
    Stepper,
    Typography,
} from '@mui/material';
import { ChevronDown, Download, Eye, Loader } from 'lucide-react';
import { useMemo } from 'react';

function SidePanelTaskSetupInputTask({ task }: { task: ITask }) {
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
        <Accordion key={task._id} sx={{ minHeight: '0px' }} disableGutters variant="outlined">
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
                        {stagedOutputs.map((stagedOutput) => (
                            <Box key={stagedOutput.id} sx={{ display: 'flex', flexDirection: 'column' }}>
                                <DatatypeFetcher
                                    datatypeId={stagedOutput.datatype}
                                    datatypeTags={stagedOutput.datatype_tags}
                                />
                                <Typography variant="body2" sx={{ fontSize: '9px', color: 'gray', marginLeft: '4px' }}>
                                    {taskName}
                                </Typography>
                            </Box>
                        ))}
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', marginRight: '4px' }}>
                        {shouldShowRerunButton && <ButtonRerunTask taskId={task._id} />}
                        {shouldShowStopButton && <ButtonStopTask taskId={task._id} />}
                        {shouldShowRemoveButton && (
                            <ButtonRemoveTask
                                sx={{ marginLeft: '4px' }}
                                taskId={task._id}
                                instanceId={task.instance_id}
                                groupId={task._group_id}
                            />
                        )}
                    </Box>
                </Box>
            </AccordionSummary>
            <AccordionDetails>
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Box>
                        {stagedOutputs.map((stagedOutput) => (
                            <Box key={stagedOutput.id} sx={{ marginBottom: '8px' }}>
                                {stagedOutputs.length > 1 && (
                                    <Box sx={{ marginBottom: '4px' }}>
                                        <DatatypeFetcher
                                            key={stagedOutput.id}
                                            datatypeId={getId(stagedOutput.datatype)}
                                            datatypeTags={stagedOutput.datatype_tags}
                                        />
                                    </Box>
                                )}
                                <Box
                                    sx={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                    }}
                                >
                                    <Button
                                        variant="outlined"
                                        sx={{ fontSize: '10px', padding: '2px 4px', width: '32%' }}
                                    >
                                        Details
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        sx={{ fontSize: '10px', padding: '2px 4px', width: '32%' }}
                                    >
                                        <Download size={14} style={{ marginRight: '4px' }} />
                                        Download
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        sx={{ fontSize: '10px', padding: '2px 4px', width: '32%' }}
                                    >
                                        <Eye size={14} style={{ marginRight: '4px' }} />
                                        Visualize
                                        <ChevronDown size={14} style={{ marginLeft: '4px' }} />
                                    </Button>
                                </Box>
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
