import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { taskQueries } from '@/domains/task/taskQueries';
import { stopReviewTask } from '@/domains/task/viewerTask';
import { launchCombo } from '@/features/ProjectData/compatibleViewerLaunch';
import { ComboViewer, MrViewScene, viewerName } from '@/features/ProjectData/compatibleViewerScene';

export function useCompatibleViewerSession({
    projectId,
    viewer,
    hasProject,
}: {
    projectId: string;
    viewer: ComboViewer;
    hasProject: boolean;
}) {
    const [busy, setBusy] = useState(false);
    const [stopping, setStopping] = useState(false);
    const [taskId, setTaskId] = useState('');
    const [url, setUrl] = useState('');
    const [error, setError] = useState('');
    const [compatibilityWarnings, setCompatibilityWarnings] = useState<string[]>([]);
    const [progress, setProgress] = useState('');
    const controller = useRef<AbortController>();
    const locked = busy || stopping || !!taskId;
    useEffect(() => () => controller.current?.abort(), []);

    const worker = useQuery({
        ...taskQueries.viewerPreflight(taskId),
        retry: false,
        refetchInterval: (query) => (query.state.data?.state === 'ready' || query.state.error ? false : 3000),
    });

    const launch = async (scene: MrViewScene, problem: string) => {
        if (locked || problem || !hasProject) return;
        setBusy(true);
        setError('');
        setCompatibilityWarnings([]);
        const current = new AbortController();
        controller.current = current;
        try {
            const result = await launchCombo({
                projectId,
                viewer,
                scene,
                signal: current.signal,
                onProgress: setProgress,
                onWarnings: setCompatibilityWarnings,
                onTask: setTaskId,
            });
            setUrl(result.url);
            setProgress('');
        } catch (reason) {
            if (!current.signal.aborted)
                setError(reason instanceof Error ? reason.message : `Unable to open ${viewerName(viewer)}.`);
        } finally {
            setBusy(false);
        }
    };

    const stop = async () => {
        if (!taskId || stopping) return;
        controller.current?.abort();
        setStopping(true);
        setError('');
        try {
            await stopReviewTask(taskId);
            setTaskId('');
            setUrl('');
            setProgress('Session stopped.');
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : 'Unable to stop the session.');
        } finally {
            setStopping(false);
        }
    };

    return {
        busy,
        stopping,
        taskId,
        url,
        error,
        compatibilityWarnings,
        progress,
        locked,
        worker,
        launch,
        stop,
        clearError: () => setError(''),
    };
}
