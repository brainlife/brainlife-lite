import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ITaskFilePreview } from './TaskFilePreview.model';
import { TaskFileRunProps } from './useTaskFileList';
import { taskDiagnosticQueries } from '@/domains/taskDiagnostic/taskDiagnosticQueries';
import { TASK_FILE_PREVIEW_MAX_BYTES, TaskFilePreviewTooLargeError, taskFileQueries } from './taskFileQueries';
import { awsBatchRequestError, isTaskRunChangedError } from '@/domains/awsBatch/useAwsBatchLogs';

const AWS_PREVIEW_BYTES = 64 * 1024;

interface PreviewLocation {
    selection: string;
    offset: number | undefined;
}

function taskFilePreviewFailure(error: Error | null) {
    if (error instanceof TaskFilePreviewTooLargeError) return { message: error.message, retryable: false };
    if (error) return awsBatchRequestError(error, 'this file preview');
    return undefined;
}

export function useTaskFilePreview({
    taskId,
    awsRunId,
    path,
    size,
    enabled = true,
    runInvalidated = false,
    onRunInvalidated,
}: TaskFileRunProps & { path: string; size?: number; enabled?: boolean }) {
    const client = useQueryClient();
    const run = JSON.stringify([taskId, awsRunId]);
    const selection = JSON.stringify([taskId, awsRunId, path]);
    const [location, setLocation] = useState<PreviewLocation>({ selection, offset: 0 });
    const current = location.selection === selection ? location : { selection, offset: 0 };
    const [invalidRun, setInvalidRun] = useState<string>();
    const invalid = runInvalidated || invalidRun === run;
    const active = !!taskId && !!path && enabled && !invalid;
    const options = awsRunId
        ? taskDiagnosticQueries.preview(taskId || '', awsRunId, path, current.offset)
        : taskFileQueries.preview(taskId, path, size);
    const query = useQuery<ITaskFilePreview, Error, ITaskFilePreview, (string | number | undefined)[]>({
        ...options,
        queryFn: async (context) => {
            try {
                return await options.queryFn!(context);
            } catch (error) {
                if (isTaskRunChangedError(error)) onRunInvalidated?.();
                throw error;
            }
        },
        enabled: active,
        retryOnMount: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
    const runChanged = isTaskRunChangedError(query.error);
    if (runChanged && invalidRun !== run) setInvalidRun(run);
    useEffect(() => {
        if (!active) {
            void client.cancelQueries({
                queryKey: awsRunId
                    ? taskDiagnosticQueries.preview(taskId || '', awsRunId, path, current.offset).queryKey
                    : taskFileQueries.preview(taskId, path, size).queryKey,
                exact: true,
            });
        }
    }, [client, active, taskId, awsRunId, path, size, current.offset]);
    const data = active && !query.error && !runChanged ? query.data : undefined;
    const failure = taskFilePreviewFailure(query.error);
    const invalidated = invalid || runChanged;
    const canNavigate = active && !invalidated && !query.isFetching && !!data && !data.binary && !!awsRunId;
    const canNext = canNavigate && data.nextOffset !== undefined;
    const canPrevious = canNavigate && data.offset > 0;
    const navigate = (offset: number | undefined) => {
        if (!canNavigate || offset === current.offset) return;
        setLocation({ selection, offset });
    };
    return {
        data,
        loading: active && query.isFetching,
        error: invalidated
            ? 'These task files changed. Refresh the task to view its current run.'
            : failure?.message || '',
        canRetry: active && !invalidated && !!failure?.retryable,
        invalidated,
        maxPreviewBytes: awsRunId ? AWS_PREVIEW_BYTES : TASK_FILE_PREVIEW_MAX_BYTES,
        refresh: () => {
            if (active && !invalidated && (!failure || failure.retryable)) void query.refetch();
        },
        nextPage: () => {
            if (canNext) navigate(data.nextOffset);
        },
        previousPage: () => {
            if (!canPrevious) return;
            navigate(Math.max(0, data.offset - AWS_PREVIEW_BYTES));
        },
        canNext,
        canPrevious,
        goToStart: () => navigate(0),
        goToEnd: () => navigate(undefined),
    };
}
