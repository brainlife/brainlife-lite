import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ITask } from '@/domains/instance/Instance.model';
import { ITaskDiagnosticEvidence } from '@/domains/taskDiagnostic/TaskDiagnostics.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import { downloadFile } from '@/lib/downloadFile';
import { awsBatchQueries } from './awsBatchQueries';
import { formatLogEvents, getCopyFeedback } from './awsBatchTask.helpers';
import { awsBatchRequestError, isTaskActive, useAwsBatchLogs } from './useAwsBatchLogs';
import { useAwsTaskLogTarget } from './useAwsTaskLogTarget';

interface UseAwsBatchTaskParams {
    task: ITask;
    logTarget?: ITaskDiagnosticEvidence;
    runInvalidated: boolean;
    onRunInvalidated?: () => void;
}

export function useAwsBatchTask({ task, logTarget, runInvalidated, onRunInvalidated }: UseAwsBatchTaskParams) {
    const [expanded, setExpanded] = useState(true);
    const [paused, setPaused] = useState(false);
    const [follow, setFollow] = useState(true);
    const [feedback, setFeedback] = useState('');
    const viewport = useRef<HTMLDivElement>(null);
    const errorLine = useRef<HTMLDivElement>(null);
    const [savedLogTarget, setSavedLogTarget] = useState<ReturnType<typeof useAwsTaskLogTarget>['target']>();
    const showingSavedLog = !!savedLogTarget;
    useEffect(() => {
        if (!isTaskActive(task.status)) setPaused(false);
    }, [task.status]);
    const logs = useAwsBatchLogs(
        task._id,
        task.status,
        expanded && !paused && !showingSavedLog && !runInvalidated,
        task.aws_job_id
    );
    const focusedLog = useAwsTaskLogTarget(
        task._id || '',
        task.aws_job_id || '',
        logTarget,
        task.status === ETaskStatus.FAILED && !runInvalidated && !logs.runChanged
    );
    const invalid = runInvalidated || logs.runChanged || focusedLog.runChanged;
    const job = useQuery({
        ...awsBatchQueries.job(task.resource_id, task.aws_job_id, task.status),
        enabled: expanded && !paused && !invalid && !!task.resource_id,
    });
    if (focusedLog.target !== savedLogTarget) {
        setSavedLogTarget(focusedLog.target);
        if (focusedLog.target) {
            setExpanded(true);
            setFollow(false);
            setFeedback('');
        }
    }
    useEffect(() => {
        if (logs.runChanged || focusedLog.runChanged) onRunInvalidated?.();
    }, [logs.runChanged, focusedLog.runChanged, onRunInvalidated]);
    useEffect(() => {
        if (focusedLog.data && !invalid) {
            viewport.current?.focus();
            errorLine.current?.scrollIntoView?.({ block: 'center' });
        }
    }, [focusedLog.data, focusedLog.target, invalid]);
    useEffect(() => {
        if (follow && !showingSavedLog && viewport.current) viewport.current.scrollTop = viewport.current.scrollHeight;
    }, [logs.events, follow, showingSavedLog]);
    const getLogText = () => (focusedLog.target ? focusedLog.data?.text || '' : formatLogEvents(logs.events));
    const handleLogCopy = async () => {
        try {
            await navigator.clipboard.writeText(getLogText());
            setFeedback(getCopyFeedback(!!focusedLog.target, true));
        } catch {
            setFeedback(getCopyFeedback(!!focusedLog.target, false));
        }
    };
    const handleLogDownload = () => {
        downloadFile(`aws-batch-${task.aws_job_id}.log`, getLogText(), 'text/plain;charset=utf-8');
    };
    const handleBackToCloudWatch = () => {
        focusedLog.close();
        setFollow(true);
        setFeedback('');
    };
    const details = invalid || job.error ? undefined : job.data;
    const jobError = job.error ? awsBatchRequestError(job.error, 'AWS job details') : undefined;
    const streaming =
        isTaskActive(task.status) &&
        !!logs.stream &&
        !['SUCCEEDED', 'FAILED'].includes(details?.status || '') &&
        (paused || logs.phase === 'live' || logs.phase === 'loading');
    const refreshable = !logs.error;
    const handleRefresh = () => {
        if (!logs.error || logs.canRetry) logs.refresh();
        if (!jobError || jobError.retryable) void job.refetch();
    };
    const handlePauseToggle = () => setPaused((value) => !value);

    return {
        expanded,
        setExpanded,
        paused,
        follow,
        setFollow,
        feedback,
        viewport,
        errorLine,
        logs,
        focusedLog,
        invalid,
        job,
        details,
        jobError,
        streaming,
        refreshable,
        handleLogCopy,
        handleLogDownload,
        handleBackToCloudWatch,
        handleRefresh,
        handlePauseToggle,
    };
}
