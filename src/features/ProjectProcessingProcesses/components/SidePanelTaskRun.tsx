import DisplayService from '@/components/DisplayService';
import AwsBatchTask from '@/components/AwsBatchTask';
import TaskStatus from '@/components/TaskStatus';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { ITaskDiagnosticEvidence } from '@models/TaskDiagnostics.model';
import { Box } from '@mui/material';
import { useCallback, useState } from 'react';
import SidePanelRunConfigs from './SidePanelTaskRunConfigs';
import SidePanelTaskRunHistory from './SidePanelTaskRunHistory';
import SidePanelTaskRunLogs from './SidePanelTaskRunLogs';
import SidePanelTaskEffectiveConfig from './SidePanelTaskEffectiveConfig';
import TaskDiagnostics from './TaskDiagnostics';
import SidePanelTaskFiles from './SidePanelTaskFiles';

function SidePanelTaskRun({ appTask }: { appTask: ITask }) {
    return <TaskRun key={`${appTask._id}:${appTask.aws_job_id || ''}`} appTask={appTask} />;
}

function TaskRun({ appTask }: { appTask: ITask }) {
    const [logTarget, setLogTarget] = useState<ITaskDiagnosticEvidence>();
    const [runInvalidated, setRunInvalidated] = useState(false);
    const invalidateRun = useCallback(() => {
        setRunInvalidated(true);
        setLogTarget(undefined);
    }, []);

    return (
        <Box>
            <Box sx={{ marginBottom: '1rem' }}>
                <DisplayService service={appTask.service} service_branch={appTask.service_branch} />
            </Box>

            <Box sx={{ marginBottom: '1rem' }}>
                <TaskStatus task={appTask} />
            </Box>

            <TaskDiagnostics
                task={appTask}
                onOpenEvidence={(evidence) => setLogTarget({ ...evidence })}
                runInvalidated={runInvalidated}
                onRunInvalidated={invalidateRun}
            />

            <Box sx={{ marginBottom: '1rem' }}>
                <SidePanelRunConfigs task={appTask} />
                {appTask.aws_job_id && <SidePanelTaskEffectiveConfig task={appTask} />}
                {appTask.aws_job_id ? (
                    <AwsBatchTask
                        task={appTask}
                        logTarget={appTask.status === ETaskStatus.FAILED ? logTarget : undefined}
                        runInvalidated={runInvalidated}
                        onRunInvalidated={invalidateRun}
                    />
                ) : (
                    <SidePanelTaskRunLogs task={appTask} />
                )}
                <SidePanelTaskRunHistory task={appTask} />
                {appTask.aws_job_id && (
                    <SidePanelTaskFiles
                        task={appTask}
                        runInvalidated={runInvalidated}
                        onRunInvalidated={invalidateRun}
                    />
                )}
            </Box>
        </Box>
    );
}

export default SidePanelTaskRun;
