import api from '@/axios.config';
import { ITask } from '@/models/Instance.model';
import { waitForViewer } from '@/features/CompetitionReview/launchReview';
import { MrViewScene, validateScene } from './scene';

export async function launchCombo(options: {
    projectId: string;
    scene: MrViewScene;
    signal: AbortSignal;
    onProgress: (message: string) => void;
    onTask: (id: string) => void;
}) {
    validateScene(options.scene);
    const { signal, onProgress, onTask } = options;
    const amaretti = import.meta.env.VITE_AMARETTI_API_URL;
    onProgress('Checking project access and selected file sizes…');
    const { data: authorized } = await api.post<{
        groupId: number | null;
        totalBytes: number;
        session: { id: string; token: string; expiresAt: number };
    }>(
        `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/mrview/manifest`,
        {
            projectId: options.projectId,
            showTensorOnStart: options.scene.showTensorOnStart ?? true,
            layers: options.scene.layers.map(({ datasetId, path, role }) => ({ datasetId, path, role })),
        },
        { signal }
    );
    signal.throwIfAborted();
    onProgress('Preparing MrView session…');
    // Let Amaretti choose the user's own execution group for a public project.
    // Project read permission never confers membership of its compute group.
    const { data: instance } = await api.post<{ _id: string }>(`${amaretti}instance`, {
        name: 'Combined MrView',
        ...(authorized.groupId == null ? {} : { group_id: authorized.groupId }),
        config: { brainlife: true },
    });
    if (!instance._id) throw new Error('Unable to create viewer session.');
    signal.throwIfAborted();
    onProgress('Preparing selected files on the viewer worker…');
    // Retain the returned ID even if the UI cancels while task creation is in flight.
    const { data: viewer } = await api.post<{ task: ITask }>(`${amaretti}task`, {
        instance_id: instance._id,
        name: 'brainlife.mrview-combo',
        service: 'brainlife/abcd-novnc',
        max_runtime: 3600 * 1000,
        remove_date: new Date(Date.now() + 3 * 3600 * 1000).toISOString(),
        config: {
            _tid: -1,
            type: 'mrview-combo',
            title: 'Combined MrView',
            input_self: true,
            project_id: options.projectId,
            mrview_session_id: authorized.session.id,
            mrview_token: authorized.session.token,
        },
        deps_config: [],
    });
    if (!viewer.task?._id) throw new Error('Unable to create MrView task.');
    onTask(viewer.task._id);
    return { taskId: viewer.task._id, url: await waitForViewer(viewer.task._id, signal, onProgress) };
}
