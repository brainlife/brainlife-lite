import { useEffect, useState } from 'react';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { ITaskFile, taskFileQueries } from './taskFileQueries';
import { taskDiagnosticQueries } from '@/domains/taskDiagnostic/taskDiagnosticQueries';
import { apiError, awsBatchRequestError, isTaskRunChangedError } from '@/domains/awsBatch/useAwsBatchLogs';
import { ITaskDiagnosticFiles } from '@/domains/taskDiagnostic/TaskDiagnostics.model';

export interface TaskFileRunProps {
    taskId?: string;
    awsRunId?: string;
    runInvalidated?: boolean;
    onRunInvalidated?: () => void;
}

function canBrowseFiles(page: ITaskDiagnosticFiles) {
    return (
        (page.provenance === 'current' && page.uploadStatus === 'complete') ||
        (page.provenance === 'legacy' && page.uploadStatus === 'unknown')
    );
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
    const aws = useInfiniteQuery({
        ...awsOptions,
        queryFn: async (context) => {
            try {
                return await awsOptions.queryFn!(context);
            } catch (error) {
                if (isTaskRunChangedError(error)) onRunInvalidated?.();
                throw error;
            }
        },
        enabled: !!awsRunId && active,
    });
    const ssh = useQuery({ ...taskFileQueries.list(taskId, path), enabled: !awsRunId && active });
    const query = awsRunId ? aws : ssh;
    const runChanged = !!awsRunId && isTaskRunChangedError(aws.error);
    if (runChanged && invalidRun !== runKey) setInvalidRun(runKey);
    useEffect(() => {
        if (awsRunId && !active) {
            void client.cancelQueries({
                queryKey: taskDiagnosticQueries.files(taskId || '', awsRunId, path).queryKey,
                exact: true,
            });
        }
    }, [client, taskId, awsRunId, path, active]);
    const provenanceChanged = aws.data?.pages.some((page) => page.provenance !== aws.data?.pages[0].provenance);
    const ready = !provenanceChanged && aws.data?.pages.every(canBrowseFiles);
    const metadata =
        aws.data?.pages.find((page) => !canBrowseFiles(page)) ??
        aws.data?.pages.find((page) => page.provenance === 'legacy') ??
        aws.data?.pages[0];
    const available = active && !query.error && !runChanged && (!awsRunId || !!ready);
    let files: ITaskFile[] = [];
    if (available) {
        if (awsRunId) {
            const distinctFiles = new Map<string, ITaskFile>();
            aws.data?.pages.forEach((page) => page.files.forEach((file) => distinctFiles.set(file.filename, file)));
            files = [...distinctFiles.values()].sort(
                (left, right) =>
                    Number(!!right.directory) - Number(!!left.directory) ||
                    (left.filename || '').localeCompare(right.filename || '')
            );
        } else files = ssh.data || [];
    }
    let error = '';
    if (query.error) {
        error =
            awsRunId && apiError(query.error).status === 409
                ? awsBatchRequestError(query.error, 'task files').message
                : apiError(query.error).message;
    } else if (awsRunId && provenanceChanged) {
        error = 'The saved file list changed while loading. Refresh to load it again.';
    }
    return {
        files,
        available,
        metadata: awsRunId && !query.error && !invalid ? metadata : undefined,
        invalidated: invalid || runChanged,
        error,
        loading: active && query.isLoading,
        refreshing: active && query.isRefetching,
        loadingMore: aws.isFetchingNextPage,
        hasMore: !!awsRunId && !!aws.hasNextPage && available,
        refresh: () => {
            if (active && !runChanged) void query.refetch();
        },
        loadMore: () => {
            if (available && !aws.isFetchingNextPage) void aws.fetchNextPage();
        },
    };
}
