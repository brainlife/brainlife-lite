import { useEffect, useRef, useState } from 'react';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { taskDiagnosticQueries } from '@hooks/taskDiagnosticQueries';
import { apiError, isTaskActive } from '@hooks/useAwsBatchLogs';
import { ETaskStatus } from '@models/Instance.model';

// The owning component is keyed by both task and job so navigation cannot mix runs.
export function useTaskDiagnostics(taskId: string, runId: string, status?: ETaskStatus) {
    const client = useQueryClient();
    const mounted = useRef(true);
    const [directory, setDirectory] = useState('');
    const [selectedPath, setSelectedPath] = useState('');
    const [offset, setOffset] = useState<number>();
    const [downloadError, setDownloadError] = useState('');
    const [downloading, setDownloading] = useState(false);
    const [downloadInvalid, setDownloadInvalid] = useState(false);
    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
        };
    }, []);
    const diagnostics = useQuery({
        ...taskDiagnosticQueries.summary(taskId, runId),
        refetchInterval: (query) => (!query.state.error && isTaskActive(status) ? 10000 : false),
    });
    const complete =
        !diagnostics.error &&
        diagnostics.data?.provenance === 'current' &&
        diagnostics.data.uploadStatus === 'complete';
    const files = useInfiniteQuery({
        ...taskDiagnosticQueries.files(taskId, runId, directory),
        enabled: complete,
    });
    const preview = useQuery({
        ...taskDiagnosticQueries.preview(taskId, runId, selectedPath, offset),
        enabled: complete && !!selectedPath,
    });
    const verificationError =
        downloadInvalid ||
        [diagnostics.error, files.error, preview.error].some((error) => error && apiError(error).status === 409);
    const available = complete && !verificationError;
    const entries = files.data?.pages.flatMap((page) => page.files) ?? [];
    const sortedFiles = [...new Map(entries.map((file) => [file.filename, file])).values()].sort(
        (first, second) =>
            Number(second.directory) - Number(first.directory) || first.filename.localeCompare(second.filename)
    );
    const openDirectory = (path: string) => {
        setDirectory(path);
        setSelectedPath('');
        setOffset(undefined);
        setDownloadError('');
    };
    const openFile = (path: string, byteOffset?: number) => {
        setSelectedPath(path);
        setOffset(byteOffset);
        setDownloadError('');
    };
    const download = async () => {
        if (!available || !selectedPath || downloading) return;
        setDownloading(true);
        setDownloadError('');
        try {
            const { url } = await client.fetchQuery(taskDiagnosticQueries.download(taskId, runId, selectedPath));
            if (!mounted.current) return;
            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = selectedPath.split('/').pop() || 'diagnostic-file';
            anchor.rel = 'noopener noreferrer';
            anchor.target = '_blank';
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
        } catch (error) {
            if (mounted.current) {
                setDownloadError(apiError(error).message);
                if (apiError(error).status === 409) setDownloadInvalid(true);
            }
        } finally {
            if (mounted.current) setDownloading(false);
        }
    };
    return {
        diagnostics,
        diagnosticsData: diagnostics.error || verificationError ? undefined : diagnostics.data,
        verificationError,
        available,
        files,
        sortedFiles,
        preview,
        directory,
        selectedPath,
        offset,
        setOffset,
        openDirectory,
        openFile,
        download,
        downloading,
        downloadError,
        refresh: () => {
            setDownloadInvalid(false);
            return client.invalidateQueries({ queryKey: taskDiagnosticQueries.run(taskId, runId) });
        },
    };
}
