import type { IDataset } from '@/domains/dataset/Dataset.model';
import type { IProject } from '@/domains/project/Project.model';
import { getId } from '@/lib/mongoId';

export const ZARR_VECTORS_UI = 'neuroglancer-zarr-vectors';

export function isZarrVectorsDatatype(datatype: IDataset['datatype']): boolean {
    return (
        getId(datatype) === '6aa856c784691735460e3bc4' ||
        (typeof datatype === 'object' && datatype?.name === 'neuro/track/zarr-vectors')
    );
}

export function generateZarrVectorsViewerUrl(dataset: IDataset, project?: IProject | null): string {
    if (!isZarrVectorsDatatype(dataset.datatype)) throw new Error('This viewer requires a Zarr Vectors dataset');
    const config = dataset.storage_config;
    let bucket: string | undefined;
    let path: string | undefined;
    if (dataset.storage === 'external' && config?.provider === 's3-project') {
        const files = config.files as { id?: string; kind?: string; source_path?: string }[] | undefined;
        const store =
            files?.find((file) => file.id === 'store' && file.kind === 'prefix') ||
            files?.find((file) => file.kind === 'prefix');
        const locator = config.locator as { bucket?: string } | undefined;
        bucket = locator?.bucket || project?.storage_config?.bucket;
        const prefix = project?.storage_config?.prefix ?? project?._id;
        if (prefix !== undefined && store?.source_path)
            path = `${prefix.replace(/\/$/, '')}/${store.source_path.replace(/^\/+/, '')}`;
    } else if (dataset.storage === 's3fs' || dataset.storage === 's3fs-embargo') {
        bucket = config?.bucket || (dataset.storage === 's3fs' ? 'brainlife' : undefined);
        const projectId = getId(dataset.project);
        const prefix =
            config?.prefix ||
            (dataset.storage === 's3fs' && projectId && dataset._id
                ? `archive/${projectId}/${dataset._id}/`
                : undefined);
        const datatype = typeof dataset.datatype === 'object' ? dataset.datatype : undefined;
        const dirname = datatype?.files?.find((file) => file.id === 'store')?.dirname || 'vectors.zarrvectors';
        if (prefix) path = `${prefix.replace(/\/$/, '')}/${dirname}`;
    }
    if (!bucket || !path) throw new Error('This Zarr Vectors dataset has no registered S3 store location');
    const key = path
        .replace(/^\/+|\/+$/g, '')
        .split('/')
        .map(encodeURIComponent)
        .join('/');
    const state = {
        layers: [{ type: 'auto', source: `s3://${bucket}/${key}/|zarr-vectors:`, name: 'zarr-vectors' }],
        selectedLayer: { visible: true, layer: 'zarr-vectors' },
        layout: '4panel-alt',
    };
    return `https://zarr-vectors-viewer.web.app/#!${encodeURIComponent(JSON.stringify(state))}`;
}
