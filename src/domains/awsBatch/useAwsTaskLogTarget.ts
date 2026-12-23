import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ITaskDiagnosticEvidence, ITaskDiagnosticPreview } from '@/domains/taskDiagnostic/TaskDiagnostics.model';
import { taskDiagnosticQueries } from '@/domains/taskDiagnostic/taskDiagnosticQueries';
import { awsBatchRequestError, isTaskRunChangedError } from './useAwsBatchLogs';

export function diagnosticLogLines(preview: ITaskDiagnosticPreview, target: ITaskDiagnosticEvidence) {
    const lines = preview.text.split('\n');
    const canMatchEvidence = preview.provenance !== 'legacy';
    const startsAtEvidence = canMatchEvidence && target.offset !== undefined && preview.offset === target.offset;
    let firstLine: number | undefined;
    if (preview.offset === 0) firstLine = 1;
    else if (startsAtEvidence) firstLine = target.line;
    const evidenceText = target.text.trim();
    const offsetMismatch = target.offset !== undefined && !startsAtEvidence;
    let highlightedIndex = -1;
    if (canMatchEvidence && !offsetMismatch) {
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
    const [target, setTarget] = useState(enabled ? requestedTarget : undefined);
    const [prevTargetRequest, setPrevTargetRequest] = useState({ requestedTarget, enabled });
    if (prevTargetRequest.requestedTarget !== requestedTarget || prevTargetRequest.enabled !== enabled) {
        setPrevTargetRequest({ requestedTarget, enabled });
        if (!enabled) setTarget(undefined);
        else if (requestedTarget) setTarget(requestedTarget);
    }
    const [downloadError, setDownloadError] = useState('');
    const [downloading, setDownloading] = useState(false);
    const [runInvalidated, setRunInvalidated] = useState(false);
    const currentRequest = useRef(0);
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
    const previewRunChanged = isTaskRunChangedError(preview.error);
    useEffect(() => {
        if (previewRunChanged) setRunInvalidated(true);
    }, [previewRunChanged]);
    const runChanged = runInvalidated || previewRunChanged;
    const legacyPreview = preview.data?.provenance === 'legacy';
    const visibleTarget = useMemo(
        () => (legacyPreview && activeTarget ? { path: activeTarget.path, text: '' } : activeTarget),
        [activeTarget, legacyPreview]
    );
    useEffect(() => {
        if (!legacyPreview) return;
        void client.invalidateQueries({
            queryKey: taskDiagnosticQueries.summary(taskId, runId).queryKey,
            exact: true,
        });
    }, [client, taskId, runId, legacyPreview]);
    const data = activeTarget && !preview.error && !runChanged && !legacyPreview ? preview.data : undefined;
    const download = async () => {
        if (!activeTarget || runChanged || legacyPreview) return;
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
            setDownloadError(awsBatchRequestError(error, 'the saved log download').message);
            if (isTaskRunChangedError(error)) setRunInvalidated(true);
        } finally {
            if (request === currentRequest.current) setDownloading(false);
        }
    };
    let errorMessage = '';
    if (preview.error) errorMessage = awsBatchRequestError(preview.error, 'the saved log').message;
    else if (legacyPreview) {
        errorMessage = 'This saved file may be from an earlier run. Open it in Files/Logs to inspect it.';
    }
    return {
        target: visibleTarget,
        data,
        lines: data && activeTarget && !data.binary ? diagnosticLogLines(data, activeTarget) : undefined,
        error: errorMessage,
        retryable: !!preview.error && awsBatchRequestError(preview.error).retryable,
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
