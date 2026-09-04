import TaskStatusIcon from '@/components/TaskStatusIcon';
import useGetTaskEvents from '@/hooks/useGetTaskEvents';
import { ETaskStatus, ITask } from '@/models/Instance.model';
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

function SidePanelTaskRunHistory({ task }: { task: ITask }) {
    const { data } = useGetTaskEvents(task._id);
    const taskEvents = data || [];

    return (
        <Accordion disableGutters sx={{ minHeight: '0px' }} variant="outlined">
            <AccordionSummary
                sx={{ minHeight: '0px' }}
                slotProps={{ content: { sx: { marginY: '8px' } } }}
                expandIcon={<ChevronDown />}
            >
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                    }}
                >
                    <Box>
                        <Typography variant="body2">Event History</Typography>
                    </Box>
                </Box>
            </AccordionSummary>
            <AccordionDetails>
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
            </AccordionDetails>
        </Accordion>
    );
}

export default SidePanelTaskRunHistory;
