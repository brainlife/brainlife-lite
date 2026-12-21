import DisplayService from './DisplayService';
import AwsBatchTask from './AwsBatchTask';
import TaskStatus from '@/domains/taskRun/TaskStatus';
import { ETaskStatus } from '@/domains/task/Task.model';
import { ITask } from '@/domains/instance/Instance.model';
import { ITaskDiagnosticEvidence } from '@/domains/taskDiagnostic/TaskDiagnostics.model';
import { Box, Stack } from '@mui/material';
import { useCallback, useState } from 'react';
import SidePanelRunConfigs from './SidePanelTaskRunConfigs';
import SidePanelTaskRunHistory from './SidePanelTaskRunHistory';
import SidePanelTaskRunLogs from './SidePanelTaskRunLogs';
import SidePanelTaskEffectiveConfig from './SidePanelTaskEffectiveConfig';
import TaskDiagnostics from './TaskDiagnostics';
import SidePanelTaskFiles from './SidePanelTaskFiles';
import { canRequestAwsTaskData, getTaskDependencyFailure } from '@/domains/task/Task.helpers';

function SidePanelTaskRun({ appTask, token }: { appTask: ITask; token: string | undefined }) {
    return (
        <TaskRun
            key={`${appTask._id}:${appTask.aws_job_id || ''}:${appTask.resource_id || ''}:${getTaskDependencyFailure(appTask) || ''}`}
            appTask={appTask}
            token={token}
        />
    );
}

function TaskRun({ appTask, token }: { appTask: ITask; token: string | undefined }) {
    const [logTarget, setLogTarget] = useState<ITaskDiagnosticEvidence>();
    const [runInvalidated, setRunInvalidated] = useState(false);
    const invalidateRun = useCallback(() => {
        setRunInvalidated(true);
        setLogTarget(undefined);
    }, []);
    const awsAvailable = canRequestAwsTaskData(appTask);

    return (
        <Stack spacing={2}>
            <DisplayService service={appTask.service} service_branch={appTask.service_branch} />

            <TaskStatus task={appTask} />

            <TaskDiagnostics
                task={appTask}
                onOpenEvidence={(evidence) => setLogTarget({ ...evidence })}
                runInvalidated={runInvalidated}
                onRunInvalidated={invalidateRun}
            />

            <Box>
                <SidePanelRunConfigs task={appTask} />
                {appTask.aws_job_id && <SidePanelTaskEffectiveConfig task={appTask} />}
                {awsAvailable && (
                    <AwsBatchTask
                        task={appTask}
                        logTarget={appTask.status === ETaskStatus.FAILED ? logTarget : undefined}
                        runInvalidated={runInvalidated}
                        onRunInvalidated={invalidateRun}
                    />
                )}
                {!appTask.aws_job_id && !getTaskDependencyFailure(appTask) && (
                    <SidePanelTaskRunLogs task={appTask} token={token} />
                )}
                <SidePanelTaskRunHistory task={appTask} />
                {appTask.aws_job_id && (
                    <SidePanelTaskFiles
                        task={appTask}
                        token={token}
                        runInvalidated={runInvalidated}
                        onRunInvalidated={invalidateRun}
                    />
                )}
            </Box>
        </Stack>
    );
}

export default SidePanelTaskRun;
