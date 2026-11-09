import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import axiosInstance from '@/axios.config';
import { ITaskDiagnosticFiles, ITaskDiagnosticPreview, ITaskDiagnostics } from '@models/TaskDiagnostics.model';

const endpoint = (taskId: string, operation: string) =>
    `${import.meta.env.VITE_AMARETTI_API_URL}task/${encodeURIComponent(taskId)}/${operation}`;

export const taskDiagnosticQueries = {
    run: (taskId: string, runId: string) => ['taskDiagnostics', taskId, runId],
    summary: (taskId: string, runId: string) =>
        queryOptions({
            queryKey: [...taskDiagnosticQueries.run(taskId, runId), 'summary'],
            queryFn: async ({ signal }) =>
                (
                    await axiosInstance.get<ITaskDiagnostics>(endpoint(taskId, 'diagnostics'), {
                        params: { runId },
                        signal,
                    })
                ).data,
            retry: false,
        }),
    files: (taskId: string, runId: string, path: string) =>
        infiniteQueryOptions({
            queryKey: [...taskDiagnosticQueries.run(taskId, runId), 'files', path],
            initialPageParam: undefined as string | undefined,
            queryFn: async ({ pageParam, signal }) =>
                (
                    await axiosInstance.get<ITaskDiagnosticFiles>(endpoint(taskId, 's3ls'), {
                        params: { runId, p: path, nextToken: pageParam },
                        signal,
                    })
                ).data,
            getNextPageParam: (page) => page.nextToken || undefined,
            retry: false,
        }),
    preview: (taskId: string, runId: string, path: string, offset?: number) =>
        queryOptions({
            queryKey: [...taskDiagnosticQueries.run(taskId, runId), 'preview', path, offset],
            queryFn: async ({ signal }) =>
                (
                    await axiosInstance.get<ITaskDiagnosticPreview>(endpoint(taskId, 's3preview'), {
                        params: { runId, p: path, offset },
                        signal,
                    })
                ).data,
            retry: false,
        }),
    download: (taskId: string, runId: string, path: string) =>
        queryOptions({
            queryKey: [...taskDiagnosticQueries.run(taskId, runId), 'download', path],
            queryFn: async ({ signal }) =>
                (
                    await axiosInstance.get<{ url: string }>(endpoint(taskId, 's3download'), {
                        params: { runId, p: path },
                        signal,
                    })
                ).data,
            staleTime: 0,
            gcTime: 0,
            retry: false,
        }),
};
