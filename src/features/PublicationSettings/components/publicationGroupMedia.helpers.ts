import type { InteractiveDataset } from '@/domains/dataset/datasetQueries';
import type { IDataType, IDatatypeVisualizerOption } from '@/domains/datatype/Datatype.model';
import type {
    IPublicationGroup,
    IPublicationGroupInteractiveVisualization,
    IPublicationGroupResource,
    IPublicationGroupVideo,
    IPublicationGroupViewerLink,
    IPublicationGroupVisualization,
} from '@/domains/publication/Publication.model';

const COHORT_ORDER = ['HCP', 'CamCAN', 'PING'];

export type NonInteractiveMediaType = 'viewer-link' | 'image' | 'video' | 'asset';

export const EMPTY_MEDIA_ITEMS = {
    'viewer-link': { title: '', url: '' } as IPublicationGroupViewerLink,
    image: { url: '', caption: '' } as IPublicationGroupVisualization,
    video: { title: '', url: '' } as IPublicationGroupVideo,
    asset: { label: '', url: '' } as IPublicationGroupResource,
};

export function canPublishInteractiveDataset(dataset: InteractiveDataset) {
    return (
        !!dataset.storage_config?.bucket ||
        dataset.storage === 's3fs' ||
        dataset.storage === 's3fs-embargo' ||
        dataset.storage === 'copy' ||
        !!dataset.viz_preview?.prefix
    );
}

function isTckDatatype(datatype: IDataType) {
    return datatype.name === 'neuro/tcks' || datatype.name === 'neuro/track/tck';
}

function hasNiiVueViewer(datatype: IDataType) {
    return (datatype.uis || []).some((ui) => typeof ui !== 'string' && ui.ui === 'niivue');
}

export function viewerOptionsForDatatype(
    datatype?: IDataType,
    uiRegistry: IDatatypeVisualizerOption[] = []
): IDatatypeVisualizerOption[] {
    if (!datatype) return [];
    const mapped = (datatype.uis || [])
        .filter((ui): ui is IDatatypeVisualizerOption => typeof ui !== 'string')
        .filter((ui) => !ui.docker && !!ui.ui);
    const hasNiiVue = mapped.some((ui) => ui.ui === 'niivue');
    if (isTckDatatype(datatype) && !hasNiiVue) {
        mapped.push(
            uiRegistry.find((ui) => ui.ui === 'niivue') || {
                _id: 'synthetic-niivue',
                ui: 'niivue',
                name: 'NiiVue',
                desc: 'Web-based neuroimaging viewer',
            }
        );
    }
    return mapped;
}

export function needsNiivueRegistry(datatypes: IDataType[]) {
    return datatypes.some((datatype) => isTckDatatype(datatype) && !hasNiiVueViewer(datatype));
}

export function sortCohortChoices(counts: Record<string, number>, savedCohorts: string[]): [string, number | null][] {
    return Array.from(new Set([...Object.keys(counts), ...savedCohorts]))
        .map((cohort): [string, number | null] => [cohort, counts[cohort] ?? null])
        .sort(([left], [right]) => {
            const leftIndex = COHORT_ORDER.indexOf(left);
            const rightIndex = COHORT_ORDER.indexOf(right);
            if (leftIndex === -1 && rightIndex === -1) return left.localeCompare(right);
            if (leftIndex === -1) return 1;
            if (rightIndex === -1) return -1;
            return leftIndex - rightIndex;
        });
}

export function savedInteractiveDatasetIds(groups: IPublicationGroup[]) {
    return Array.from(
        new Set(
            groups
                .flatMap((publicationGroup) => publicationGroup.interactiveVisualizations || [])
                .map((visualization) => visualization.dataset_id)
                .filter((datasetId): datasetId is string => !!datasetId)
        )
    );
}

export function mergeDatasetsById(...datasetLists: InteractiveDataset[][]) {
    const byId = new Map<string, InteractiveDataset>();
    datasetLists.flat().forEach((dataset) => {
        if (dataset._id) byId.set(dataset._id, dataset);
    });
    return Array.from(byId.values());
}

export function groupDatasetsByDatatype(
    datasets: InteractiveDataset[],
    getDatatypeName: (dataset: InteractiveDataset) => string,
    getLabel: (dataset: InteractiveDataset) => string
) {
    const byDatatype: Record<string, InteractiveDataset[]> = {};
    datasets.forEach((dataset) => {
        const datatypeName = getDatatypeName(dataset) || 'Unknown datatype';
        if (!byDatatype[datatypeName]) byDatatype[datatypeName] = [];
        byDatatype[datatypeName].push(dataset);
    });
    Object.values(byDatatype).forEach((groupDatasets) => {
        groupDatasets.sort((left, right) => getLabel(left).localeCompare(getLabel(right)));
    });
    return byDatatype;
}

export function resolveInteractiveStorage(
    dataset: InteractiveDataset,
    group: Pick<IPublicationGroup, 's3bucket' | 's3prefix'>,
    publicationProjectId?: string
) {
    if (dataset.viz_preview?.bucket && dataset.viz_preview.prefix) {
        return { s3bucket: dataset.viz_preview.bucket, s3prefix: dataset.viz_preview.prefix };
    }
    if (dataset.storage_config?.bucket) {
        return { s3bucket: dataset.storage_config.bucket, s3prefix: dataset.storage_config.prefix || '' };
    }
    if (dataset.storage === 's3fs' || dataset.storage === 's3fs-embargo') {
        const datasetProjectId =
            typeof dataset.project === 'string' ? dataset.project : dataset.project?._id || publicationProjectId;
        return {
            s3bucket: dataset.storage_config?.bucket || 'brainlife',
            s3prefix:
                dataset.storage_config?.prefix || `archive/${datasetProjectId || publicationProjectId}/${dataset._id}/`,
        };
    }
    const groupPrefix = (group.s3prefix || '').replace(/\/+$/, '');
    return { s3bucket: group.s3bucket || 'apex-connects', s3prefix: `${groupPrefix}/${dataset._id}` };
}

export function buildInteractiveVisualization(
    dataset: InteractiveDataset,
    viewer: string,
    datatypeName: string,
    storage: { s3bucket: string; s3prefix: string }
) {
    return {
        viewer,
        datatype: datatypeName,
        dataset_id: dataset._id,
        s3bucket: storage.s3bucket,
        s3prefix: storage.s3prefix,
        files: {},
        caption: '',
        thumbnail: '',
        autoload: true,
    } as IPublicationGroupInteractiveVisualization;
}

export function buildMediaItemPatch(
    group: IPublicationGroup,
    mediaType: NonInteractiveMediaType
): Partial<IPublicationGroup> {
    switch (mediaType) {
        case 'viewer-link':
            return { viewerLinks: [...(group.viewerLinks || []), { ...EMPTY_MEDIA_ITEMS['viewer-link'] }] };
        case 'image':
            return { visualizations: [...(group.visualizations || []), { ...EMPTY_MEDIA_ITEMS.image }] };
        case 'video':
            return { videoPlaylist: [...(group.videoPlaylist || []), { ...EMPTY_MEDIA_ITEMS.video }] };
        case 'asset':
            return { resources: [...(group.resources || []), { ...EMPTY_MEDIA_ITEMS.asset }] };
    }
}
