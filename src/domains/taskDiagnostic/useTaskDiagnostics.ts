import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { taskDiagnosticQueries } from '@/domains/taskDiagnostic/taskDiagnosticQueries';
import { awsBatchRequestError, isTaskRunChangedError } from '@/domains/awsBatch/useAwsBatchLogs';
import { ETaskStatus } from '@/domains/task/Task.model';
import { ITask } from '@/domains/instance/Instance.model';
import { canRequestAwsTaskData } from '@/domains/task/Task.helpers';

function isTemporaryFailure(error: unknown) {
    if (!error) return false;
    return awsBatchRequestError(error).retryable;
}

export function useTaskDiagnostics(task: ITask, runInvalidated = false, onRunInvalidated?: () => void) {
    const client = useQueryClient();
    const taskId = task._id || '';
    const runId = task.aws_job_id || '';
    const failed = task.status === ETaskStatus.FAILED && canRequestAwsTaskData(task);
    const diagnostics = useQuery({
        ...taskDiagnosticQueries.summary(taskId, runId),
        enabled: (query) =>
            failed &&
            !runInvalidated &&
            (!query.state.error || isTemporaryFailure(query.state.error)) &&
            (!query.state.data || query.state.data.runId === runId),
    });
    const invalidResponse =
        failed &&
        (isTaskRunChangedError(diagnostics.error) || (!!diagnostics.data && diagnostics.data.runId !== runId));
    const verificationError = runInvalidated || invalidResponse;

    useEffect(() => {
        if (invalidResponse) onRunInvalidated?.();
    }, [invalidResponse, onRunInvalidated]);

    useEffect(() => {
        const cancel = () => {
            void client.cancelQueries({
                queryKey: taskDiagnosticQueries.summary(taskId, runId).queryKey,
                exact: true,
            });
        };
        if (!failed || runInvalidated) cancel();
        return cancel;
    }, [client, taskId, runId, failed, runInvalidated]);

    let diagnosticsData = failed && !diagnostics.error && !verificationError ? diagnostics.data : undefined;
    if (diagnosticsData?.provenance === 'legacy') diagnosticsData = { ...diagnosticsData, summary: null };
    const canRetry = failed && !verificationError && isTemporaryFailure(diagnostics.error);

    return {
        diagnostics,
        diagnosticsData,
        verificationError,
        canRetry,
        available: diagnosticsData?.provenance === 'current' && diagnosticsData.uploadStatus === 'complete',
        refresh: () => {
            if (failed && !verificationError && (!diagnostics.error || canRetry)) return diagnostics.refetch();
        },
    };
}
