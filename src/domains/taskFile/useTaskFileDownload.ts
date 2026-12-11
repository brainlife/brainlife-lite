import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { taskDiagnosticQueries } from '@/domains/taskDiagnostic/taskDiagnosticQueries';
import { awsBatchRequestError, isTaskRunChangedError } from '@/domains/awsBatch/useAwsBatchLogs';
import { TaskFileRunProps } from './useTaskFileList';

export function useTaskFileDownload({
    taskId,
    awsRunId,
    runInvalidated = false,
    onRunInvalidated,
    path,
}: TaskFileRunProps & { path: string }) {
    const client = useQueryClient();
    const [downloading, setDownloading] = useState(false);
    const [error, setError] = useState('');
    const [invalidRun, setInvalidRun] = useState<string>();
    const runKey = `${taskId}:${awsRunId || ''}`;
    const invalid = runInvalidated || invalidRun === runKey;
    const request = useRef(0);
    useEffect(() => {
        request.current += 1;
        setDownloading(false);
        setError('');
        return () => {
            request.current += 1;
            if (taskId && awsRunId) {
                void client.cancelQueries({
                    queryKey: taskDiagnosticQueries.download(taskId, awsRunId, path).queryKey,
                    exact: true,
                });
            }
        };
    }, [client, taskId, awsRunId, path, invalid]);
    const download = async () => {
        if (!taskId || !awsRunId || invalid || downloading) return;
        const current = request.current;
        setDownloading(true);
        setError('');
        try {
            const result = await client.fetchQuery(taskDiagnosticQueries.download(taskId, awsRunId, path));
            if (current !== request.current) return;
            const anchor = document.createElement('a');
            anchor.href = result.url;
            anchor.download = path.split('/').pop() || 'file';
            anchor.click();
        } catch (failure) {
            if (current !== request.current) return;
            setError(awsBatchRequestError(failure, 'this file').message);
            if (isTaskRunChangedError(failure)) {
                setInvalidRun(runKey);
                onRunInvalidated?.();
            }
        } finally {
            if (current === request.current) setDownloading(false);
        }
    };
    return { download, downloading, error, invalidated: invalid };
}
