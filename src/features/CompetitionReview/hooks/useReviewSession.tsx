import { useEffect, useMemo, useRef, useState } from 'react';
import { stopReviewTask, waitForViewer } from '@/domains/task/viewerTask';
import { blindReview } from '../blindReview';
import { getReviewErrorMessage } from '../CompetitionReview.helpers';
import { launchReview } from '../launchReview';
import { assessmentImages, buildScene, Direction, DisplayMode, getPair, ReviewConfig, Subject } from '../review';

export function useReviewSession(sourceConfig: ReviewConfig, groupId: number) {
    const config = useMemo(() => blindReview(sourceConfig), [sourceConfig]);
    const [submission, setSubmission] = useState(config.submissions[0]?.id || '');
    const [subject, setSubject] = useState<Subject>('M');
    const [direction, setDirection] = useState<Direction>('PSOCT_to_DMRI');
    const [mode, setMode] = useState<DisplayMode>('outline');
    const [busy, setBusy] = useState(false);
    const [stopping, setStopping] = useState(false);
    const [progress, setProgress] = useState('');
    const [error, setError] = useState('');
    const [url, setUrl] = useState('');
    const [taskId, setTaskId] = useState('');
    const controller = useRef<AbortController>();
    useEffect(() => () => controller.current?.abort(), []);

    let selectionError = '';
    let pair: ReturnType<typeof getPair> | undefined;
    try {
        pair = getPair(config, submission, subject, direction);
    } catch (reason) {
        selectionError = reason instanceof Error ? reason.message : 'Invalid review configuration.';
    }
    const submissionLabel = config.submissions.find((item) => item.id === submission)?.label || submission;
    const scene = pair
        ? buildScene(subject, direction, mode, pair.reference.path, pair.result.path, submissionLabel)
        : undefined;
    const inventory = assessmentImages(config);
    const locked = busy || stopping || !!taskId;

    const handleReviewLaunch = async () => {
        if (!pair || !scene || locked) return;
        const current = new AbortController();
        controller.current = current;
        setBusy(true);
        setError('');
        setUrl('');
        try {
            const result = await launchReview({
                groupId,
                title: scene.title || config.title,
                ...pair,
                scene,
                signal: current.signal,
                onProgress: setProgress,
                onTask: setTaskId,
            });
            if (!current.signal.aborted) {
                setUrl(result.url);
                setProgress('Viewer desktop is ready.');
            }
        } catch (reason) {
            if (!current.signal.aborted)
                setError(
                    getReviewErrorMessage(
                        config.blindReview,
                        reason,
                        'Unable to open FSLeyes. Stop this session before retrying.',
                        'Unable to open FSLeyes.'
                    )
                );
        } finally {
            if (!current.signal.aborted) setBusy(false);
        }
    };

    const handleSessionReconnect = async () => {
        if (!taskId || busy || stopping || !pair?.reference.url) return;
        const current = new AbortController();
        controller.current = current;
        setBusy(true);
        setError('');
        try {
            const nextUrl = await waitForViewer(taskId, current.signal, setProgress);
            if (!current.signal.aborted) {
                setUrl(nextUrl);
                setProgress('Viewer desktop is ready.');
            }
        } catch (reason) {
            if (!current.signal.aborted)
                setError(
                    getReviewErrorMessage(
                        config.blindReview,
                        reason,
                        'Unable to connect to the viewer. Retry the connection or stop this session.',
                        'Unable to connect to the viewer.'
                    )
                );
        } finally {
            if (!current.signal.aborted) setBusy(false);
        }
    };

    const handleSessionStop = async () => {
        if (!taskId) return;
        controller.current?.abort();
        setBusy(false);
        setStopping(true);
        setError('');
        try {
            await stopReviewTask(taskId);
            setTaskId('');
            setUrl('');
            setProgress('Session stop requested. You can choose another view.');
        } catch (reason) {
            setError(
                getReviewErrorMessage(
                    config.blindReview,
                    reason,
                    'Unable to stop the session. Please retry.',
                    'Unable to stop the session.'
                )
            );
        } finally {
            setStopping(false);
        }
    };

    return {
        config,
        submission,
        setSubmission,
        subject,
        setSubject,
        direction,
        setDirection,
        mode,
        setMode,
        busy,
        stopping,
        progress,
        error,
        url,
        taskId,
        selectionError,
        pair,
        scene,
        inventory,
        locked,
        handleReviewLaunch,
        handleSessionReconnect,
        handleSessionStop,
    };
}
