import { useEffect, useState } from 'react';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { ITaskFile, taskFileQueries } from './taskFileQueries';
import { taskDiagnosticQueries } from './taskDiagnosticQueries';
import { apiError } from './useAwsBatchLogs';

export interface TaskFileRunProps {
    taskId?: string;
    awsRunId?: string;
    runInvalidated?: boolean;
    onRunInvalidated?: () => void;
}

export function useTaskFileList({
    taskId,
    awsRunId,
    runInvalidated = false,
    onRunInvalidated,
    path,
    enabled = true,
}: TaskFileRunProps & { path: string; enabled?: boolean }) {
    const client = useQueryClient();
    const runKey = `${taskId}:${awsRunId || ''}`;
    const [invalidRun, setInvalidRun] = useState<string>();
    const invalid = runInvalidated || invalidRun === runKey;
    const active = !!taskId && enabled && !invalid;
    const awsOptions = taskDiagnosticQueries.files(taskId || '', awsRunId || '', path);
    const aws = useInfiniteQuery({ ...awsOptions, enabled: !!awsRunId && active });
    const ssh = useQuery({ ...taskFileQueries.list(taskId, path), enabled: !awsRunId && active });
    const query = awsRunId ? aws : ssh;
    const runChanged = !!awsRunId && !!aws.error && apiError(aws.error).status === 409;
    useEffect(() => {
        if (!runChanged) return;
        setInvalidRun(runKey);
        onRunInvalidated?.();
    }, [runChanged, runKey, onRunInvalidated]);
    useEffect(() => {
        if (awsRunId && !active) {
            void client.cancelQueries({
                queryKey: taskDiagnosticQueries.files(taskId || '', awsRunId, path).queryKey,
                exact: true,
            });
        }
    }, [client, taskId, awsRunId, path, active]);
    const metadata =
        aws.data?.pages.find((page) => page.provenance !== 'current' || page.uploadStatus !== 'complete') ??
        aws.data?.pages[0];
    let files: ITaskFile[] = [];
    if (active && !query.error && !runChanged) {
        if (awsRunId) {
            const distinctFiles = new Map<string, ITaskFile>();
            const ready = aws.data?.pages.every(
                (page) => page.provenance === 'current' && page.uploadStatus === 'complete'
            );
            if (ready)
                aws.data?.pages.forEach((page) => page.files.forEach((file) => distinctFiles.set(file.filename, file)));
            files = [...distinctFiles.values()].sort(
                (left, right) =>
                    Number(!!right.directory) - Number(!!left.directory) ||
                    (left.filename || '').localeCompare(right.filename || '')
            );
        } else files = ssh.data || [];
    }
    return {
        files,
        metadata: awsRunId && !query.error && !invalid ? metadata : undefined,
        invalidated: invalid || runChanged,
        error: query.error ? apiError(query.error).message : '',
        loading: active && query.isLoading,
        refreshing: active && query.isRefetching,
        loadingMore: aws.isFetchingNextPage,
        hasMore: !!awsRunId && !!aws.hasNextPage && active && !query.error,
        refresh: () => {
            if (active && !runChanged) void query.refetch();
        },
        loadMore: () => {
            if (active && !runChanged && !aws.isFetchingNextPage && !aws.error) void aws.fetchNextPage();
        },
    };
}
