import { IDataset } from '@/models/Dataset.model';

export type LayerRole = 'base' | 'overlay' | 'tract';
export type SceneLayer = { datasetId: string; path: string; label: string; role: LayerRole; size?: number };
export type MrViewScene = { version: 1; layers: SceneLayer[]; showTensorOnStart?: boolean };
export const COMBO_TYPES = ['anat/t1w', 'neuro/anat/t1w', 'tensor', 'neuro/tensor', 'track/tck', 'neuro/track/tck'];

export function datatypeName(dataset: IDataset) {
    return typeof dataset.datatype === 'object' ? dataset.datatype.name || '' : dataset.datatype || '';
}
export function roleFor(dataset: IDataset): LayerRole | undefined {
    const name = datatypeName(dataset);
    if (name === 'anat/t1w' || name === 'neuro/anat/t1w') return 'base';
    if (name === 'tensor' || name === 'neuro/tensor') return 'overlay';
    if (name === 'track/tck' || name === 'neuro/track/tck') return 'tract';
}
export function subjectKey(dataset: IDataset) {
    return dataset.meta?.subject || '';
}
export function isCompatibleSelection(datasets: IDataset[]) {
    const roles = datasets.map(roleFor);
    return (
        datasets.length >= 2 &&
        roles.every((role) => role !== undefined) &&
        roles.filter((role) => role === 'base').length === 1 &&
        roles.some((role) => role === 'overlay' || role === 'tract') &&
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
export function layerFiles(dataset: IDataset, inventory?: (string | { name: string; size?: number })[]): SceneLayer[] {
    const role = roleFor(dataset);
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
            if (role === 'tract') return /\.tck$/i.test(path);
            if (!/\.(nii(\.gz)?|mif(\.gz)?)$/i.test(path)) return false;
            if (role === 'base') return true;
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
export function selectionError(datasets: IDataset[]) {
    if (!datasets.length) return 'Select a T1w image and at least one tensor map or tract.';
    if (datasets.some((dataset) => !roleFor(dataset))) return 'Choose anat/t1w, tensor, and track/tck datasets only.';
    if (datasets.some((dataset) => !dataset.meta?.subject)) return 'Each dataset needs a subject annotation.';
    if (new Set(datasets.map(subjectKey)).size !== 1) return 'Choose datasets from one subject.';
    if (datasets.some((dataset) => dataset.removed || dataset.status !== 'stored'))
        return 'Wait until all selected datasets are stored.';
    if (datasets.some((dataset) => dataset.storage === 'external' || dataset.storage_config?.storage === 'external'))
        return 'Import reference-only datasets into Brainlife storage before opening MrView.';
    if (datasets.some((dataset) => !['s3fs', 's3fs-embargo', 'copy'].includes(dataset.storage || '')))
        return 'Selected-file viewing requires archived S3 datasets or copies backed by S3.';
    return '';
}
export function validateScene(scene: MrViewScene) {
    if (scene.showTensorOnStart !== undefined && typeof scene.showTensorOnStart !== 'boolean')
        throw new Error('Invalid initial tensor visibility.');
    if (
        scene.version !== 1 ||
        scene.layers.length < 2 ||
        scene.layers.length > 1000 ||
        scene.layers.filter((layer) => layer.role === 'base').length !== 1 ||
        !scene.layers.some((layer) => layer.role === 'overlay' || layer.role === 'tract')
    )
        throw new Error('Choose one T1w base and between 1 and 999 overlay or tract files.');
    const keys = new Set<string>();
    for (const layer of scene.layers) {
        if (!layer.datasetId || !['base', 'overlay', 'tract'].includes(layer.role))
            throw new Error('Invalid scene layer.');
        relativePath(layer.path);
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
