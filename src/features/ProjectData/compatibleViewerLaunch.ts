import {
    authorizeViewerManifest,
    createViewerInstance,
    submitViewerTask,
    waitForViewer,
} from '@/domains/task/viewerTask';
import { ComboViewer, viewerName, MrViewScene, validateScene } from './compatibleViewerScene';

export async function launchCombo(options: {
    viewer?: ComboViewer;
    projectId: string;
    scene: MrViewScene;
    signal: AbortSignal;
    onProgress: (message: string) => void;
    onTask: (id: string) => void;
    onWarnings?: (warnings: string[]) => void;
}) {
    const viewer = options.viewer ?? 'mrview';
    const name = viewerName(viewer);
    validateScene(options.scene, viewer);
    const { signal, onProgress, onTask } = options;
    onProgress(
        viewer === 'itksnap'
            ? 'Checking access, file sizes, and segmentation compatibility…'
            : 'Checking project access and selected file sizes…'
    );
    const authorized = await authorizeViewerManifest(
        {
            viewer,
            projectId: options.projectId,
            showTensorOnStart: options.scene.showTensorOnStart ?? true,
            layers: options.scene.layers.map(({ datasetId, path, role }) => ({ datasetId, path, role })),
        },
        { signal }
    );
    signal.throwIfAborted();
    options.onWarnings?.(authorized.warnings || []);
    onProgress(`Preparing ${name} session…`);
    // Let Amaretti choose the user's own execution group for a public project.
    // Project read permission never confers membership of its compute group.
    const instance = await createViewerInstance({
        name: `Combined ${name}`,
        ...(authorized.groupId == null ? {} : { group_id: authorized.groupId }),
        // Viewer compute is not an analysis process. Project process lists use
        // config.brainlife=true to identify analysis instances.
        config: { brainlife: false, viewer },
    });
    if (!instance._id) throw new Error('Unable to create viewer session.');
    signal.throwIfAborted();
    onProgress('Preparing selected files on the viewer worker…');
    // Retain the returned ID even if the UI cancels while task creation is in flight.
    const taskResponse = await submitViewerTask({
        instance_id: instance._id,
        name: `brainlife.${viewer}-combo`,
        service: 'brainlife/abcd-novnc',
        max_runtime: 3600 * 1000,
        remove_date: new Date(Date.now() + 3 * 3600 * 1000).toISOString(),
        config: {
            _tid: -1,
            type: `${viewer}-combo`,
            title: `Combined ${name}`,
            input_self: true,
            project_id: options.projectId,
            mrview_session_id: authorized.session.id,
            mrview_token: authorized.session.token,
        },
        deps_config: [],
    });
    if (!taskResponse.task?._id) throw new Error(`Unable to create ${name} task.`);
    onTask(taskResponse.task._id);
    return { taskId: taskResponse.task._id, url: await waitForViewer(taskResponse.task._id, signal, onProgress) };
}
