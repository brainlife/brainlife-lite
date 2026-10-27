import { IDataset } from '@/models/Dataset.model';

export type LayerRole = 'base' | 'overlay' | 'tract' | 'segmentation';
export type SceneLayer = { datasetId: string; path: string; label: string; role: LayerRole; size?: number };
export type ComboViewer = 'mrview' | 'itksnap';
export const viewerName = (viewer: ComboViewer) => (viewer === 'itksnap' ? 'ITK-SNAP' : 'MrView');
export type MrViewScene = { version: 1; layers: SceneLayer[]; showTensorOnStart?: boolean };
export const BASE_TYPES = ['anat/t1w', 'neuro/anat/t1w', 'dwi', 'neuro/dwi'];
export const COMBO_TYPES = [
    'dwi',
    'neuro/dwi',
    'anat/t1w',
    'neuro/anat/t1w',
    'tensor',
    'neuro/tensor',
    'track/tck',
    'neuro/track/tck',
    'tcks',
    'neuro/tcks',
];

export const ITKSNAP_TYPES = [
    'dwi',
    'neuro/dwi',
    'anat/t1w',
    'neuro/anat/t1w',
    'anat/t2w',
    'neuro/anat/t2w',
    'tensor',
    'neuro/tensor',
    'mask',
    'neuro/mask',
    'parc',
    'neuro/parc',
    'parcellation',
    'neuro/parcellation',
    'parcellation/volume',
    'neuro/parcellation/volume',
];

export function datatypeName(dataset: IDataset) {
    return typeof dataset.datatype === 'object' ? dataset.datatype.name || '' : dataset.datatype || '';
}
export function roleFor(dataset: IDataset, viewer: ComboViewer = 'mrview', baseId?: string): LayerRole | undefined {
    const name = datatypeName(dataset);
    if (BASE_TYPES.includes(name)) return baseId === undefined || dataset._id === baseId ? 'base' : 'overlay';
    if (name === 'tensor' || name === 'neuro/tensor') return 'overlay';
    if (viewer === 'itksnap') {
        if (['anat/t2w', 'neuro/anat/t2w'].includes(name)) return 'overlay';
        if (
            [
                'mask',
                'neuro/mask',
                'parc',
                'neuro/parc',
                'parcellation',
                'neuro/parcellation',
                'parcellation/volume',
                'neuro/parcellation/volume',
            ].includes(name)
        )
            return 'segmentation';
        return undefined;
    }
    if (['track/tck', 'neuro/track/tck', 'tcks', 'neuro/tcks'].includes(name)) return 'tract';
}
export function subjectKey(dataset: IDataset) {
    return dataset.meta?.subject || '';
}
export function isCompatibleSelection(datasets: IDataset[], viewer: ComboViewer = 'mrview') {
    const bases = datasets.filter((dataset) => BASE_TYPES.includes(datatypeName(dataset)));
    const kinds = bases.map((dataset) => datatypeName(dataset).replace(/^neuro\//, ''));
    const roles = datasets.map((dataset) => roleFor(dataset, viewer, bases[0]?._id));
    return (
        datasets.length >= 2 &&
        bases.length >= 1 &&
        new Set(kinds).size === kinds.length &&
        roles.every((role) => role !== undefined) &&
        roles.filter((role) => role === 'base').length === 1 &&
        roles.some((role) => role === 'overlay' || role === 'tract' || role === 'segmentation') &&
        datasets.every((dataset) => !!subjectKey(dataset)) &&
        new Set(datasets.map(subjectKey)).size === 1
    );
}
export function datasetLabel(dataset: IDataset) {
    return (
        [...(dataset.tags || []), ...(dataset.datatype_tags || [])].filter(Boolean).join(' · ') ||
        dataset.desc ||
        datatypeName(dataset)
    );
}
export function relativePath(path: string) {
    if (
        !path ||
        path.startsWith('/') ||
        path.includes('\\') ||
        [...path].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127) ||
        path.split('/').some((part) => !part || part === '.' || part === '..')
    ) {
        throw new Error('Invalid dataset file path.');
    }
    return path;
}
export function layerFiles(
    dataset: IDataset,
    inventory?: (string | { name: string; size?: number })[],
    viewer: ComboViewer = 'mrview',
    baseId?: string
): SceneLayer[] {
    const role = roleFor(dataset, viewer, baseId);
    if (!role || !dataset._id) return [];
    const files = typeof dataset.datatype === 'object' ? dataset.datatype.files || [] : [];
    const candidates =
        inventory?.map((file) => (typeof file === 'string' ? file : file.name)) ??
        files.flatMap((file) => (file.filename ? [file.filename] : []));
    const sizes = new Map(
        inventory?.flatMap((file) =>
            typeof file !== 'string' && Number.isSafeInteger(file.size) && file.size! >= 0
                ? [[file.name, file.size] as const]
                : []
        ) || []
    );
    return [...new Set(candidates)]
        .filter((path) => {
            if (viewer === 'itksnap' && !/\.nii(\.gz)?$/i.test(path)) return false;
            if (role === 'tract') return /\.tck$/i.test(path);
            if (!/\.(nii(\.gz)?|mif(\.gz)?)$/i.test(path)) return false;
            if (
                BASE_TYPES.includes(datatypeName(dataset)) ||
                role === 'base' ||
                role === 'segmentation' ||
                (viewer === 'itksnap' && !['tensor', 'neuro/tensor'].includes(datatypeName(dataset)))
            )
                return true;
            const stem = path
                .split('/')
                .pop()!
                .replace(/\.(nii|mif)(\.gz)?$/i, '');
            const id = files.find((file) => file.filename === path)?.id || '';
            return /(^|[_-])(fa|ad|md|rd|adc|cl|cp|cs)([_-]|$)/i.test(stem) || /^(fa|ad|md|rd|adc|cl|cp|cs)$/i.test(id);
        })
        .map((path) => ({
            datasetId: dataset._id!,
            path: relativePath(path),
            size: sizes.get(path),
            role,
            label: `${datasetLabel(dataset)} · ${path.split('/').pop()}`,
        }));
}
export function layerKey(layer: SceneLayer) {
    return JSON.stringify([layer.datasetId, layer.path]);
}
export function selectionError(datasets: IDataset[], viewer: ComboViewer = 'mrview') {
    if (!datasets.length)
        return viewer === 'itksnap'
            ? 'Select a T1w or DWI image and at least one additional image or segmentation.'
            : 'Select a T1w or DWI image and at least one tensor map or tract.';
    if (datasets.some((dataset) => !roleFor(dataset, viewer)))
        return viewer === 'itksnap'
            ? 'Choose T1w, DWI, T2w, tensor, mask, or parcellation datasets only.'
            : 'Choose anat/t1w, dwi, tensor, track/tck, and tcks datasets only.';
    if (datasets.some((dataset) => !dataset.meta?.subject)) return 'Each dataset needs a subject annotation.';
    if (new Set(datasets.map(subjectKey)).size !== 1) return 'Choose datasets from one subject.';
    if (datasets.some((dataset) => dataset.removed || dataset.status !== 'stored'))
        return 'Wait until all selected datasets are stored.';
    if (datasets.some((dataset) => dataset.storage === 'external' || dataset.storage_config?.storage === 'external'))
        return `Import reference-only datasets into Brainlife storage before opening ${viewerName(viewer)}.`;
    if (datasets.some((dataset) => !['s3fs', 's3fs-embargo', 'copy'].includes(dataset.storage || '')))
        return 'Selected-file viewing requires archived S3 datasets or copies backed by S3.';
    return '';
}
export function validateScene(scene: MrViewScene, viewer: ComboViewer = 'mrview') {
    if (scene.showTensorOnStart !== undefined && typeof scene.showTensorOnStart !== 'boolean')
        throw new Error('Invalid initial tensor visibility.');
    if (
        scene.version !== 1 ||
        scene.layers.length < 2 ||
        scene.layers.length > 1000 ||
        scene.layers.filter((layer) => layer.role === 'base').length !== 1 ||
        !scene.layers.some(
            (layer) => layer.role === 'overlay' || layer.role === (viewer === 'itksnap' ? 'segmentation' : 'tract')
        )
    )
        throw new Error(
            viewer === 'itksnap'
                ? 'Choose one T1w or DWI base and between 1 and 999 additional image or segmentation files.'
                : 'Choose one T1w or DWI base and between 1 and 999 overlay or tract files.'
        );
    const keys = new Set<string>();
    for (const layer of scene.layers) {
        if (
            !layer.datasetId ||
            !(viewer === 'itksnap' ? ['base', 'overlay', 'segmentation'] : ['base', 'overlay', 'tract']).includes(
                layer.role
            )
        )
            throw new Error('Invalid scene layer.');
        relativePath(layer.path);
        if (viewer === 'itksnap' && !/\.nii(\.gz)?$/i.test(layer.path))
            throw new Error('ITK-SNAP requires NIfTI image files.');
        if (keys.has(layerKey(layer))) throw new Error('A file can only be included once.');
        keys.add(layerKey(layer));
    }
}

export function sceneSize(layers: SceneLayer[]) {
    const known = layers.filter((layer) => Number.isSafeInteger(layer.size) && layer.size! >= 0);
    return { bytes: known.reduce((sum, layer) => sum + layer.size!, 0), unknown: layers.length - known.length };
}
export function formatBytes(bytes: number) {
    if (!Number.isFinite(bytes) || bytes < 0) return 'Size unavailable';
    if (bytes < 1024) return `${bytes} B`;
    const units = ['KiB', 'MiB', 'GiB', 'TiB'];
    const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)) - 1, units.length - 1);
    return `${(bytes / 1024 ** (index + 1)).toFixed(1)} ${units[index]}`;
}
export type WorkerPreflight = {
    totalBytes: number;
    downloadBytes: number;
    mountedBytes: number;
    cachedBytes: number;
    availableMemoryBytes: number;
    diskAvailableBytes: number;
    warnings: string[];
    state: 'preparing' | 'ready';
    completedFiles?: number;
};
