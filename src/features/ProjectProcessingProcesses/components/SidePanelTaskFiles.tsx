import { useState } from 'react';
import { Accordion, AccordionDetails, AccordionSummary, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import TaskFiles from '@components/TaskFiles/TaskFiles';
import { ITask } from '@models/Instance.model';

interface Props {
    task: ITask;
    runInvalidated: boolean;
    onRunInvalidated: () => void;
}

export default function SidePanelTaskFiles({ task, runInvalidated, onRunInvalidated }: Props) {
    const [expanded, setExpanded] = useState(false);
    if (!task._id || !task.aws_job_id) return null;

    return (
        <Accordion expanded={expanded} onChange={(_, value) => setExpanded(value)} disableGutters variant="outlined">
            <AccordionSummary expandIcon={<ChevronDown />}>
                <Typography variant="body2">Files/Logs</Typography>
            </AccordionSummary>
            <AccordionDetails>
                {expanded && (
                    <TaskFiles
                        key={`${task._id}:${task.aws_job_id}`}
                        taskId={task._id}
                        awsRunId={task.aws_job_id}
                        runInvalidated={runInvalidated}
                        onRunInvalidated={onRunInvalidated}
                    />
                )}
            </AccordionDetails>
        </Accordion>
    );
}
