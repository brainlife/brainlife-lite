import api from '@/app/axios.config';
import { ITask } from '@/domains/instance/Instance.model';
import { amaretti, pause, terminalTaskStatuses, waitForViewer } from '@/domains/task/viewerTask';
import { ImageSource, ReviewScene, REVIEW_VIEWER, validateRelativePath, validateSourceUrl } from './review';

export function stagedPath(task: ITask, source: ImageSource): string {
    const output = task.config?._outputs?.find(
        (item) => item.dataset_id === source.datasetId || item.id === source.datasetId
    );
    if (!output?.subdir)
        throw new Error('This image was not staged as a local file. Import it into brainlife.io storage first.');
    return validateRelativePath(`${output.subdir}/${source.path}`);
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
            if (terminalTaskStatuses.has(stage.status || ''))
                throw new Error(stage.status_msg || `Image staging ${stage.status}.`);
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
