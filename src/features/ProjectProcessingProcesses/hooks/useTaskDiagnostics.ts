import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { taskDiagnosticQueries } from '@hooks/taskDiagnosticQueries';
import { apiError } from '@hooks/useAwsBatchLogs';
import { ETaskStatus } from '@models/Instance.model';

export function useTaskDiagnostics(
    taskId: string,
    runId: string,
    status?: ETaskStatus,
    runInvalidated = false,
    onRunInvalidated?: () => void
) {
    const client = useQueryClient();
    const failed = !!taskId && !!runId && status === ETaskStatus.FAILED;
    const diagnostics = useQuery({
        ...taskDiagnosticQueries.summary(taskId, runId),
        enabled: (query) =>
            failed &&
            !runInvalidated &&
            (!query.state.error || apiError(query.state.error).status !== 409) &&
            (!query.state.data || query.state.data.runId === runId),
    });
    const invalidResponse =
        (!!diagnostics.error && apiError(diagnostics.error).status === 409) ||
        (!!diagnostics.data && diagnostics.data.runId !== runId);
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

    const diagnosticsData = failed && !diagnostics.error && !verificationError ? diagnostics.data : undefined;

    return {
        diagnostics,
        diagnosticsData,
        verificationError,
        available: diagnosticsData?.provenance === 'current' && diagnosticsData.uploadStatus === 'complete',
        refresh: () => {
            if (failed && !verificationError) return diagnostics.refetch();
        },
    };
}
