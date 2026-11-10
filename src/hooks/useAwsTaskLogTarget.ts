import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ITaskDiagnosticEvidence, ITaskDiagnosticPreview } from '@models/TaskDiagnostics.model';
import { taskDiagnosticQueries } from './taskDiagnosticQueries';
import { apiError } from './useAwsBatchLogs';

export function diagnosticLogLines(preview: ITaskDiagnosticPreview, target: ITaskDiagnosticEvidence) {
    const lines = preview.text.split('\n');
    const startsAtEvidence = target.offset !== undefined && preview.offset === target.offset;
    const firstLine = preview.offset === 0 ? 1 : startsAtEvidence ? target.line : undefined;
    const evidenceText = target.text.trim();
    const offsetMismatch = target.offset !== undefined && !startsAtEvidence;
    let highlightedIndex = -1;
    if (!offsetMismatch) {
        if (startsAtEvidence) highlightedIndex = 0;
        else if (firstLine !== undefined && target.line !== undefined) highlightedIndex = target.line - firstLine;
        else if (target.line === undefined && evidenceText) {
            highlightedIndex = lines.findIndex((line) => line.includes(evidenceText));
        }
    }
    // Evidence may be truncated by the API, so match it within the full log line.
    if (evidenceText && !lines[highlightedIndex]?.includes(evidenceText)) highlightedIndex = -1;
    return lines.map((text, index) => ({
        text,
        lineNumber: firstLine === undefined ? undefined : firstLine + index,
        highlighted: index === highlightedIndex,
    }));
}

export function useAwsTaskLogTarget(
    taskId: string,
    runId: string,
    requestedTarget: ITaskDiagnosticEvidence | undefined,
    enabled: boolean
) {
    const client = useQueryClient();
    const [target, setTarget] = useState<ITaskDiagnosticEvidence>();
    const [downloadError, setDownloadError] = useState('');
    const [downloading, setDownloading] = useState(false);
    const [runInvalidated, setRunInvalidated] = useState(false);
    const currentRequest = useRef(0);
    useEffect(() => {
        if (!enabled) setTarget(undefined);
        else if (requestedTarget) setTarget(requestedTarget);
    }, [requestedTarget, enabled]);
    useEffect(() => {
        currentRequest.current += 1;
        setDownloadError('');
        setDownloading(false);
        return () => {
            currentRequest.current += 1;
        };
    }, [target, enabled, runInvalidated]);
    const activeTarget = enabled ? target : undefined;
    const preview = useQuery({
        ...taskDiagnosticQueries.preview(
            taskId,
            runId,
            activeTarget?.path || '',
            activeTarget?.offset ?? (activeTarget?.line !== undefined ? 0 : undefined)
        ),
        enabled: !!activeTarget?.path && !runInvalidated,
    });
    const previewRunChanged = !!preview.error && apiError(preview.error).status === 409;
    useEffect(() => {
        if (previewRunChanged) setRunInvalidated(true);
    }, [previewRunChanged]);
    const runChanged = runInvalidated || previewRunChanged;
    const data = activeTarget && !preview.error && !runChanged ? preview.data : undefined;
    const download = async () => {
        if (!activeTarget || runChanged) return;
        const request = currentRequest.current;
        setDownloading(true);
        setDownloadError('');
        try {
            const result = await client.fetchQuery(taskDiagnosticQueries.download(taskId, runId, activeTarget.path));
            if (request !== currentRequest.current) return;
            const anchor = document.createElement('a');
            anchor.href = result.url;
            anchor.download = activeTarget.path.split('/').pop() || 'log';
            anchor.click();
        } catch (error) {
            if (request !== currentRequest.current) return;
            setDownloadError(apiError(error).message);
            if (apiError(error).status === 409) setRunInvalidated(true);
        } finally {
            if (request === currentRequest.current) setDownloading(false);
        }
    };
    return {
        target: activeTarget,
        data,
        lines: data && activeTarget && !data.binary ? diagnosticLogLines(data, activeTarget) : undefined,
        error: preview.error ? apiError(preview.error).message : '',
        loading: !!activeTarget && preview.isFetching,
        runChanged,
        download,
        downloadError,
        downloading,
        refresh: () => {
            if (!runChanged) void preview.refetch();
        },
        close: () => setTarget(undefined),
    };
}
