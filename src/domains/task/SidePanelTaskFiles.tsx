import { useState } from 'react';
import { Accordion, AccordionDetails, AccordionSummary, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import TaskFiles from './TaskFiles';
import { ITask } from '@/domains/instance/Instance.model';
import { canRequestAwsTaskData, getTaskDependencyFailure } from '@/domains/task/Task.helpers';

interface Props {
    task: ITask;
    runInvalidated: boolean;
    onRunInvalidated: () => void;
    token: string | undefined;
}

export default function SidePanelTaskFiles({ task, runInvalidated, onRunInvalidated, token }: Props) {
    const [expanded, setExpanded] = useState(false);
    if (!task._id || !task.aws_job_id) return null;

    return (
        <Accordion expanded={expanded} onChange={(_, value) => setExpanded(value)} disableGutters variant="outlined">
            <AccordionSummary expandIcon={<ChevronDown />}>
                <Typography variant="body2">Files/Logs</Typography>
            </AccordionSummary>
            <AccordionDetails>
                {expanded &&
                    (canRequestAwsTaskData(task) ? (
                        <TaskFiles
                            token={token}
                            key={`${task._id}:${task.aws_job_id}`}
                            taskId={task._id}
                            awsRunId={task.aws_job_id}
                            runInvalidated={runInvalidated}
                            onRunInvalidated={onRunInvalidated}
                        />
                    ) : (
                        <Typography variant="body2" color="text.secondary">
                            {getTaskDependencyFailure(task)
                                ? 'Files and logs are unavailable because this run was blocked by an input task.'
                                : 'Files and logs are unavailable because this task has no assigned compute resource.'}
                        </Typography>
                    ))}
            </AccordionDetails>
        </Accordion>
    );
}
