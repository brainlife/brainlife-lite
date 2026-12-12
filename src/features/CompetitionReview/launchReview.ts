import { isAxiosError } from 'axios';
import api from '@/app/axios.config';
import { ITask } from '@/domains/instance/Instance.model';
import { ImageSource, ReviewScene, REVIEW_VIEWER, validateRelativePath, validateSourceUrl } from './review';

const amaretti = () => import.meta.env.VITE_AMARETTI_API_URL;
const terminal = new Set(['failed', 'stopped', 'removed', 'stop_requested', 'remove_requested', 'finished']);

function pause(signal: AbortSignal) {
    return new Promise<void>((resolve, reject) => {
        signal.throwIfAborted();
        const abort = () => {
            clearTimeout(timer);
            reject(new DOMException('Cancelled', 'AbortError'));
        };
        const timer = setTimeout(() => {
            signal.removeEventListener('abort', abort);
            resolve();
        }, 3000);
        signal.addEventListener('abort', abort, { once: true });
    });
}

export function stagedPath(task: ITask, source: ImageSource): string {
    const output = task.config?._outputs?.find(
        (item) => item.dataset_id === source.datasetId || item.id === source.datasetId
    );
    if (!output?.subdir)
        throw new Error('This image was not staged as a local file. Import it into brainlife.io storage first.');
    return validateRelativePath(`${output.subdir}/${source.path}`);
}

export async function stopReviewTask(taskId: string) {
    const { data: task } = await api.get<ITask>(`${amaretti()}task/${encodeURIComponent(taskId)}`);
    if (terminal.has(task.status || '')) return;
    await api.put(`${amaretti()}task/stop/${encodeURIComponent(taskId)}`);
}

export async function launchReview(options: {
    groupId: number;
    title: string;
    reference: ImageSource;
    result: ImageSource;
    scene: ReviewScene;
    signal: AbortSignal;
    onProgress: (message: string) => void;
    onTask: (taskId: string) => void;
}): Promise<{ url: string; taskId: string }> {
    const { signal, onProgress, onTask } = options;
    const request = { signal };
    onProgress('Preparing review session…');
    const instance = await api.post<{ _id: string }>(
        `${amaretti()}instance`,
        {
            name: 'Competition review',
            group_id: options.groupId,
            config: { brainlife: true },
        },
        request
    );
    const instanceId = instance.data._id;
    if (!instanceId) throw new Error('The review instance could not be created.');
    let scene = options.scene;
    let input: { input_self: true } | { input_instance_id: string; input_task_id: string };
    let dependencies: { task: string; subdirs: string[] }[] = [];
    if (options.reference.url && options.result.url) {
        input = { input_self: true };
        scene = {
            ...scene,
            reference: { ...scene.reference, url: validateSourceUrl(options.reference.url) },
            result: { ...scene.result, url: validateSourceUrl(options.result.url) },
        };
    } else {
        if (!options.reference.datasetId || !options.result.datasetId)
            throw new Error('Both images need a dataset ID or S3 URL.');
        onProgress('Staging reference and result images…');
        const staged = await api.post<{ task: ITask }>(
            `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/stage`,
            {
                instance_id: instanceId,
                dataset_ids: [...new Set([options.reference.datasetId, options.result.datasetId])],
            },
            request
        );
        let stage = staged.data.task;
        if (!stage?._id) throw new Error('The image staging task could not be created.');
        const stageId = stage._id;
        onTask(stageId);
        const deadline = Date.now() + 15 * 60 * 1000;
        while (stage.status !== 'finished') {
            if (terminal.has(stage.status || '')) throw new Error(stage.status_msg || `Image staging ${stage.status}.`);
            if (Date.now() > deadline)
                throw new Error('Staging is taking longer than expected. Stop this session before retrying.');
            await pause(signal);
            stage = (await api.get<ITask>(`${amaretti()}task/${stageId}`, request)).data;
        }
        scene = {
            ...options.scene,
            reference: { ...options.scene.reference, path: stagedPath(stage, options.reference) },
            result: { ...options.scene.result, path: stagedPath(stage, options.result) },
        };
        input = { input_instance_id: stage.instance_id || instanceId, input_task_id: stageId };
        dependencies = [{ task: stageId, subdirs: [...new Set(scenePaths(stage, options))] }];
    }
    onProgress('Starting FSLeyes…');
    // Staging is complete. Do not offer to stop that task while the viewer is being submitted.
    onTask('');
    const response = await api.post<{ task: ITask }>(
        `${amaretti()}task`,
        {
            instance_id: instanceId,
            name: 'brainlife.fsleyes-review',
            service: 'brainlife/abcd-novnc',
            max_runtime: 3600 * 1000,
            remove_date: new Date(Date.now() + 3 * 3600 * 1000).toISOString(),
            config: {
                _tid: -1,
                ...input,
                type: REVIEW_VIEWER,
                title: options.title,
                review_scene: scene,
            },
            deps_config: dependencies,
        },
        request
    );
    const taskId = response.data.task?._id;
    if (!taskId) throw new Error('The viewer task could not be created.');
    onTask(taskId);
    return { url: await waitForViewer(taskId, signal, onProgress), taskId };
}

function scenePaths(stage: ITask, options: { reference: ImageSource; result: ImageSource }) {
    return [options.reference, options.result].map((source) => {
        const output = stage.config?._outputs?.find(
            (item) => item.dataset_id === source.datasetId || item.id === source.datasetId
        );
        return validateRelativePath(output?.subdir || '');
    });
}

export function isViewerFilePending(error: unknown): boolean {
    if (!isAxiosError(error)) return false;
    const status = error.response?.status;
    if ([404, 409, 503].includes(status || 0)) return true;
    if (status !== 500) return false;
    // Amaretti forwards SFTP stat errors through its generic HTTP 500 handler.
    // Only retry the known missing-connection-file case, not every server error.
    const data = error.response?.data;
    const message = typeof data === 'string' ? data : JSON.stringify(data || '');
    return /url\.txt/i.test(message) && /no such file|ENOENT/i.test(message);
}

export async function waitForViewer(taskId: string, signal: AbortSignal, onProgress: (message: string) => void) {
    const deadline = Date.now() + 15 * 60 * 1000;
    while (Date.now() < deadline) {
        signal.throwIfAborted();
        const { data: task } = await api.get<ITask>(`${amaretti()}task/${encodeURIComponent(taskId)}`, { signal });
        if (terminal.has(task.status || '')) throw new Error(task.status_msg || `Viewer ${task.status}.`);
        onProgress(task.status === 'running' ? 'Waiting for the viewer desktop…' : 'Waiting for a viewer worker…');
        if (task.status === 'running') {
            try {
                const { data } = await api.get<string>(
                    `${amaretti()}task/download/${encodeURIComponent(taskId)}/url.txt`,
                    { signal, responseType: 'text' }
                );
                const url = new URL(data.trim());
                if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
                    throw new Error('The viewer returned an invalid address.');
                }
                return url.toString();
            } catch (error) {
                if (!isViewerFilePending(error)) throw error;
                onProgress('The worker is starting the viewer; waiting for its connection file…');
            }
        }
        await pause(signal);
    }
    throw new Error('The viewer is taking longer than expected. Stop this session before retrying.');
}
