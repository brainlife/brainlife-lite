import type { QueryClient } from '@tanstack/react-query';
import { JSON_VIEWER_UI, isJsonViewerFile, jsonTaskFiles, JsonViewerFile } from '@/domains/datatype/jsonViewer';
import { signedTaskFile } from '@/domains/awsBatch/awsBatchOutput';
import { stagedTractSource } from '@/lib/stagedTract.utils';
import { stagedNiftiSource } from '@/lib/stagedNifti.utils';
import { listDatasetVizFiles } from '@/domains/dataset/datasetVizFiles';
import { listViewerTaskFiles } from '@/domains/task/viewerTask';
import type { IDataType, IDatatypeVisualizerOption } from '@/domains/datatype/Datatype.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import type { IDataset } from '@/domains/dataset/Dataset.model';
import type { IInstance, ITask } from '@/domains/instance/Instance.model';
import type { IQueryFilters } from '@/lib/apiRequestParams';
import { projectQueries } from '@/domains/project/projectQueries';
import { referenceSourceProjectId } from '@/domains/dataset/referenceDataset';
import { generateZarrVectorsViewerUrl, ZARR_VECTORS_UI } from '@/domains/dataset/zarrVectors.utils';
import {
    externalNiftiSource,
    externalNiftiViewerUrl,
    externalNiftiNeuroglancerUrl,
} from '@/domains/dataset/externalNifti.utils';
import { getDefaultOmeZarrDisplaySettings, inspectOmeZarrDisplayMetadata } from '@/lib/omeZarrMetadata.utils';
import { generateOmeZarrNeuroglancerUrl } from '@/lib/omeZarrNeuroglancer.utils';
import { buildPublicS3ObjectUrl, buildPublicS3StoreUrl } from '@/lib/publicS3Url.utils';
import { DIRECT_NIIVUE_UIS, MESH_EXTENSIONS, NEUROGLANCER_UI_IDS, VOLUME_EXTENSIONS } from './datasetViewer.consts';
import {
    awsOutputSource,
    buildDirectVizFileUrl,
    buildViewerPath,
    readStoredJwt,
    resolveBossDBNeuroglancerUrl,
    resolveNeurosiftUrl,
} from './datasetViewer.helpers';
import type { DatasetViewerFrameState } from './useDatasetViewerFrames';

export type ViewerFiles = Record<string, unknown> | null | undefined;
export type DatasetViewerSource = { subdir?: string; task?: ITask; files?: ViewerFiles };
export type DirectNiiVueSource = {
    fileUrl: string;
    fileName: string;
    isMask?: boolean;
    isCsd?: boolean;
    isOmeZarr?: boolean;
    meshSources?: { url: string; name: string; size?: number }[];
    meshCollectionLabel?: string;
};
export type DirectTiffSource = { fileUrl: string; fileName: string; fileSize?: number };
export type AwsBatchOutputSource = { taskId: string; subdir?: string; entry?: string; mode: 'html' | 'raw' };
export type ResolvedDatasetViewer = Pick<
    DatasetViewerFrameState,
    'path' | 'directNiiVue' | 'directTiff' | 'directJson' | 'directAws' | 'omeZarr'
>;

export interface DatasetViewerSourceDeps {
    queryClient: Pick<QueryClient, 'fetchQuery'>;
    projectGroupId: number | undefined;
    findTaskByParams: (params: IQueryFilters) => Promise<ITask[]>;
    getExistingStagedTaskIfExists: (datasetId: string) => Promise<ITask | null>;
    getTaskFiles: (taskId: string) => Promise<unknown>;
    createNewInstance: (params: { description?: string; groupId?: number; name?: string }) => Promise<IInstance>;
    stage: (params: { instanceId: string; datasetIds: string[] }) => Promise<{ data: { task: ITask } }>;
}

export async function resolveDirectNiiVueSource(
    targetDataset: IDataset,
    option: IDatatypeVisualizerOption
): Promise<DirectNiiVueSource | null> {
    if (
        !targetDataset._id ||
        (targetDataset.storage !== 's3fs' && targetDataset.storage !== 's3fs-embargo') ||
        option.docker ||
        !option.ui ||
        !DIRECT_NIIVUE_UIS.has(option.ui)
    ) {
        return null;
    }

    const files = await listDatasetVizFiles(targetDataset._id);
    const lowerName = (name: string) => name.toLowerCase();
    const isMeshViewer =
        option.ui === 'tractview' ||
        option.ui === 'surfaces' ||
        (option.ui === 'niivue' &&
            typeof targetDataset.datatype !== 'string' &&
            ['neuro/track/tck', 'neuro/tcks'].includes(targetDataset.datatype?.name || ''));

    if (isMeshViewer) {
        const meshes = files.filter((file) =>
            MESH_EXTENSIONS.some((extension) => lowerName(file.name).endsWith(extension))
        );
        if (!meshes.length) return null;
        return {
            fileUrl: '',
            fileName: targetDataset.desc || 'mesh data',
            meshSources: meshes.map((file) => ({
                name: file.name,
                size: file.size,
                url: buildDirectVizFileUrl(targetDataset._id as string, file.name),
            })),
            meshCollectionLabel: option.ui === 'surfaces' ? 'Surfaces' : 'Tracts',
        };
    }

    const isCsd = typeof targetDataset.datatype !== 'string' && targetDataset.datatype?.name === 'neuro/csd';
    const csdVolumes = files
        .filter((file) => /(?:^|\/)lmax(2|4|6|8|10|12|14)\.nii(?:\.gz)?$/i.test(file.name))
        .sort((a, b) => Number(b.name.match(/lmax(\d+)/i)?.[1]) - Number(a.name.match(/lmax(\d+)/i)?.[1]));
    if (isCsd && !csdVolumes.length) throw new Error('No CSD coefficient volume found');
    const volume = isCsd
        ? csdVolumes[0]
        : files.find((file) => VOLUME_EXTENSIONS.some((extension) => lowerName(file.name).endsWith(extension)));
    if (!volume) return null;
    return {
        fileUrl: buildDirectVizFileUrl(targetDataset._id, volume.name),
        fileName: volume.name,
        isCsd,
    };
}

export async function resolveOmeZarrStoreUrl(deps: DatasetViewerSourceDeps, targetDataset: IDataset) {
    if (targetDataset.storage !== 'external' || targetDataset.storage_config?.provider !== 's3-project') {
        return null;
    }
    const datatypeName = typeof targetDataset.datatype === 'string' ? undefined : targetDataset.datatype?.name;
    if (datatypeName !== 'neuro/ome-zarr') return null;

    const files = targetDataset.storage_config?.files as
        | { id?: string; kind?: string; source_path?: string }[]
        | undefined;
    const store = files?.find((file) => file.kind === 'prefix' && typeof file.source_path === 'string');
    if (!store?.source_path) throw new Error('This OME-Zarr dataset has no registered store root');

    const locator = targetDataset.storage_config?.locator as { bucket?: string } | undefined;
    const sourceProjectId = referenceSourceProjectId(targetDataset);
    if (!sourceProjectId) throw new Error('Reference input has no source project');
    const datasetProject = await deps.queryClient.fetchQuery(projectQueries.detail(sourceProjectId));
    const bucket = locator?.bucket || datasetProject?.storage_config?.bucket;
    const projectPrefix = datasetProject?.storage_config?.prefix || datasetProject?._id;
    if (!bucket || !projectPrefix) throw new Error('This OME-Zarr dataset has no accessible S3 location');

    const normalizedProjectPrefix = projectPrefix.endsWith('/') ? projectPrefix : `${projectPrefix}/`;
    const storeUrl = buildPublicS3StoreUrl(bucket, `${normalizedProjectPrefix}${store.source_path}`);
    return storeUrl;
}

export async function resolveOmeZarrNeuroglancerUrl(deps: DatasetViewerSourceDeps, targetDataset: IDataset) {
    const storeUrl = await resolveOmeZarrStoreUrl(deps, targetDataset);
    if (!storeUrl) return null;
    const metadata = await inspectOmeZarrDisplayMetadata(storeUrl);
    if (!metadata) return { path: generateOmeZarrNeuroglancerUrl(storeUrl) };
    const display = getDefaultOmeZarrDisplaySettings(metadata);
    return {
        path: generateOmeZarrNeuroglancerUrl(storeUrl, { metadata, display }),
        omeZarr: { source: storeUrl, metadata, display },
    };
}

export async function resolveDirectTiffSource(
    deps: DatasetViewerSourceDeps,
    targetDataset: IDataset
): Promise<DirectTiffSource | null> {
    if (targetDataset.storage !== 'external' || targetDataset.storage_config?.provider !== 's3-project') {
        return null;
    }
    const datatypeName = typeof targetDataset.datatype === 'string' ? undefined : targetDataset.datatype?.name;
    if (!['tif', 'tiff', 'neuro/tif', 'neuro/tiff'].includes(datatypeName || '')) return null;

    const files = targetDataset.storage_config?.files as
        | { id?: string; kind?: string; source_path?: string; access?: { url?: string } }[]
        | undefined;
    const source = files?.find((file) => file.kind === 'object' && typeof file.source_path === 'string');
    if (!source?.source_path) throw new Error('This TIFF dataset has no registered source object');

    const locator = targetDataset.storage_config?.locator as { bucket?: string } | undefined;
    const sourceProjectId = referenceSourceProjectId(targetDataset);
    if (!sourceProjectId) throw new Error('Reference input has no source project');
    const datasetProject = await deps.queryClient.fetchQuery(projectQueries.detail(sourceProjectId));
    const bucket = locator?.bucket || datasetProject?.storage_config?.bucket;
    const projectPrefix = datasetProject?.storage_config?.prefix || datasetProject?._id;
    if (!bucket || !projectPrefix) throw new Error('This TIFF dataset has no accessible S3 location');

    const normalizedPrefix = projectPrefix.endsWith('/') ? projectPrefix : `${projectPrefix}/`;
    return {
        fileUrl: buildPublicS3ObjectUrl(bucket, `${normalizedPrefix}${source.source_path}`),
        fileName: source.source_path.split('/').at(-1) || source.source_path,
        fileSize: targetDataset.size,
    };
}

export async function searchForExistingStagedTask(
    deps: DatasetViewerSourceDeps,
    targetDataset: IDataset,
    preferBatchOutput = false
): Promise<DatasetViewerSource> {
    if (!targetDataset?._id) throw new Error('No dataset id');
    const findOriginal = async (): Promise<DatasetViewerSource> => {
        const originalTaskId = targetDataset.prov?.task?._id;
        if (!originalTaskId) return {};
        const tasks = await deps.findTaskByParams({
            find: { _id: originalTaskId, status: ETaskStatus.FINISHED },
            limit: 1,
        });
        const task = tasks[0];
        const output = task?.config?._outputs?.find((item) => item.id === targetDataset.prov?.output_id);
        if (!task || !output) return {};
        return { task, subdir: targetDataset.prov?.subdir || output.subdir, files: output.files };
    };

    // A previously staged copy must not override the original Batch output.
    // Provenance snapshots omit aws_job_id, so resolve the authoritative task.
    const original = preferBatchOutput ? await findOriginal() : undefined;
    if (original?.task?.aws_job_id) return original;

    const staged = await deps.getExistingStagedTaskIfExists(targetDataset._id);
    const output = staged?.config?._outputs?.find(
        (item) => item.dataset_id === targetDataset._id || item.id === targetDataset._id
    );
    if (staged && output) return { task: staged, subdir: output.subdir, files: output.files };
    return original ?? (await findOriginal());
}

export async function isTaskAccessible(deps: DatasetViewerSourceDeps, taskId: string) {
    try {
        await deps.getTaskFiles(taskId);
        return true;
    } catch {
        return false;
    }
}

export async function stageData(deps: DatasetViewerSourceDeps, targetDataset: IDataset) {
    if (!targetDataset?._id || !targetDataset.project) throw new Error('No dataset id');
    const newInstanceRes = await deps.createNewInstance({
        description: '',
        name: 'brainlife.download',
        groupId: deps.projectGroupId,
    });
    if (!newInstanceRes._id) throw new Error('No instance id');
    const res = await deps.stage({
        instanceId: newInstanceRes._id,
        datasetIds: [targetDataset._id],
    });
    return res.data.task;
}

export async function taskJsonFiles(
    task: ITask,
    datatype?: IDataType,
    subdir?: string,
    files?: ViewerFiles
): Promise<JsonViewerFile[]> {
    if (!task._id) throw new Error('No task id');
    return Promise.all(
        jsonTaskFiles(datatype, files).map(async (name) => {
            if (/^https:\/\//i.test(name)) return { name, url: name };
            if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(name)) throw new Error('Unsupported JSON file URL');
            const path = [subdir, name].filter(Boolean).join('/');
            if (task.aws_job_id) return { name, url: await signedTaskFile(task._id!, path) };
            const encodedPath = path.split('/').map(encodeURIComponent).join('/');
            const token = readStoredJwt();
            return {
                name,
                url: `${import.meta.env.VITE_AMARETTI_API_URL}task/download/${encodeURIComponent(task._id!)}/${encodedPath}${token ? `?at=${encodeURIComponent(token)}` : ''}`,
            };
        })
    );
}

export async function stagedNiiVue(
    task: ITask,
    datatype: IDataType | undefined,
    subdir: string | undefined,
    files: ViewerFiles,
    option: IDatatypeVisualizerOption
): Promise<DirectNiiVueSource | null> {
    if (option.docker || option.ui !== 'niivue' || !task._id) return null;
    const options = {
        taskId: task._id,
        datatype: datatype?.name,
        subdir,
        files,
        apiUrl: import.meta.env.VITE_AMARETTI_API_URL,
        token: readStoredJwt(),
    };
    if (['neuro/track/tck', 'neuro/tcks'].includes(datatype?.name || '')) {
        return stagedTractSource({
            ...options,
            listFiles: (path) => listViewerTaskFiles(options.taskId, path),
        });
    }
    return stagedNiftiSource(options);
}

export async function resolveViewerForDataset(
    deps: DatasetViewerSourceDeps,
    targetDataset: IDataset,
    option: IDatatypeVisualizerOption
): Promise<ResolvedDatasetViewer> {
    if (!targetDataset._id) throw new Error('No dataset id');
    const targetDatatype = typeof targetDataset.datatype === 'string' ? undefined : targetDataset.datatype;
    if (!option.docker && ['niivue', 'papaya', 'volumeviewer', 'zarrview', 'neuroglancer'].includes(option.ui || '')) {
        const source = externalNiftiSource(targetDataset);
        if (source) {
            if (option.ui === 'niivue') return { directNiiVue: source };
            if (NEUROGLANCER_UI_IDS.has(option.ui!)) return { path: externalNiftiNeuroglancerUrl(source) };
            return { path: externalNiftiViewerUrl(targetDataset, option.ui!, source) };
        }
    }

    if (option.ui === ZARR_VECTORS_UI) {
        const sourceProjectId = referenceSourceProjectId(targetDataset);
        const sourceProject =
            targetDataset.storage === 'external' && sourceProjectId
                ? await deps.queryClient.fetchQuery(projectQueries.detail(sourceProjectId))
                : undefined;
        return { path: generateZarrVectorsViewerUrl(targetDataset, sourceProject) };
    }

    if (!option.docker && option.ui === 'niivue' && targetDatatype?.name === 'neuro/ome-zarr') {
        const storeUrl = await resolveOmeZarrStoreUrl(deps, targetDataset);
        if (!storeUrl) throw new Error('This OME-Zarr storage source is not supported by NiiVue yet');
        return { directNiiVue: { fileUrl: storeUrl, fileName: targetDataset.desc || 'OME-Zarr', isOmeZarr: true } };
    }

    if (option.ui === 'neurosift') {
        const path = resolveNeurosiftUrl(targetDataset);
        if (path) return { path };
    }

    if (option.ui && NEUROGLANCER_UI_IDS.has(option.ui)) {
        const bossDBViewer = resolveBossDBNeuroglancerUrl(targetDataset);
        if (bossDBViewer) return bossDBViewer;
        const viewer = await resolveOmeZarrNeuroglancerUrl(deps, targetDataset);
        if (viewer) return viewer;
    }

    if (option.ui === 'tiff') {
        const directTiff = await resolveDirectTiffSource(deps, targetDataset);
        if (directTiff) return { directTiff };
    }

    if (option.ui === JSON_VIEWER_UI && ['s3fs', 's3fs-embargo'].includes(targetDataset.storage || '')) {
        const vizFiles = await listDatasetVizFiles(targetDataset._id!);
        const names = [...new Set(vizFiles.map((file) => file.name).filter(isJsonViewerFile))];
        return {
            directJson: names.map((name) => ({ name, url: buildDirectVizFileUrl(targetDataset._id!, name) })),
        };
    }
    const directNiiVue = await resolveDirectNiiVueSource(targetDataset, option);
    if (directNiiVue) return { directNiiVue };

    const { files, subdir, task } = await searchForExistingStagedTask(
        deps,
        targetDataset,
        option.ui === 'html' || option.ui === 'raw' || option.ui === JSON_VIEWER_UI
    );

    if (task?._id) {
        if (option.ui === JSON_VIEWER_UI && task.aws_job_id)
            return { directJson: await taskJsonFiles(task, targetDatatype, subdir, files) };
        const awsSource = awsOutputSource(task, subdir, files, option);
        if (awsSource) return { directAws: awsSource };
        const isAccessible = await isTaskAccessible(deps, task._id);
        if (isAccessible) {
            if (option.ui === JSON_VIEWER_UI)
                return { directJson: await taskJsonFiles(task, targetDatatype, subdir, files) };
            const nifti = await stagedNiiVue(task, targetDatatype, subdir, files, option);
            if (nifti) return { directNiiVue: nifti };
            return { path: buildViewerPath(task, targetDatatype, subdir, files, option) };
        }
    }

    const newStageTask = await stageData(deps, targetDataset);
    if (option.ui === JSON_VIEWER_UI)
        return { directJson: await taskJsonFiles(newStageTask, targetDatatype, targetDataset._id) };
    const nifti = await stagedNiiVue(newStageTask, targetDatatype, targetDataset._id, undefined, option);
    if (nifti) return { directNiiVue: nifti };
    return { path: buildViewerPath(newStageTask, targetDatatype, targetDataset._id, undefined, option) };
}
