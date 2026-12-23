import { IDataset } from '@/domains/dataset/Dataset.model';
import {
    ComboViewer,
    datasetLabel,
    datatypeName,
    formatBytes,
    isBaseCandidate,
    layerKey,
    LayerRole,
    MrViewScene,
    roleFor,
    SceneLayer,
    selectionError,
    subjectKey,
    validateScene,
} from '@/features/ProjectData/compatibleViewerScene';

export function getInitialBaseId(initialDatasets: IDataset[], viewer: ComboViewer): string {
    return (
        (
            initialDatasets.find((dataset) => ['anat/t1w', 'neuro/anat/t1w'].includes(datatypeName(dataset))) ||
            initialDatasets.find((dataset) => roleFor(dataset, viewer) === 'base') ||
            initialDatasets.find((dataset) => isBaseCandidate(dataset, viewer))
        )?._id || ''
    );
}

export function getInitialShowTensorOnStart(initialDatasets: IDataset[], viewer: ComboViewer): boolean {
    return (
        initialDatasets.some((dataset) => roleFor(dataset, viewer) === 'overlay') ||
        initialDatasets.filter((dataset) => roleFor(dataset, viewer) === 'base').length > 1
    );
}

export function getLayerSections(viewer: ComboViewer) {
    return viewer === 'itksnap' ? (['overlay', 'segmentation'] as const) : (['overlay', 'tract', 'odf'] as const);
}

export function isLayerEnabledByDefault(
    layer: SceneLayer,
    availableFiles: SceneLayer[],
    selected: IDataset[]
): boolean {
    if (layer.role === 'base') return availableFiles.find((item) => item.role === 'base') === layer;
    return (
        layer.role === 'segmentation' ||
        !['tensor', 'neuro/tensor'].includes(
            datatypeName(selected.find((dataset) => dataset._id === layer.datasetId)!)
        ) ||
        layer.role === 'tract' ||
        /(^|[/_.-])fa[_.-]/i.test(layer.path)
    );
}

export function buildScene(
    enabledLayers: SceneLayer[],
    additionalImages: Record<string, boolean>,
    isItk: boolean,
    showTensorOnStart: boolean
): MrViewScene {
    return {
        version: 1,
        layers: enabledLayers.map((layer) =>
            isItk && layer.role === 'segmentation' && additionalImages[layer.datasetId]
                ? { ...layer, role: 'overlay' as const }
                : layer
        ),
        showTensorOnStart,
    };
}

export function chooseBaseFileChoices(availableFiles: SceneLayer[], chosenKey: string): Record<string, boolean> {
    return Object.fromEntries(
        availableFiles
            .filter((file) => file.role === 'base')
            .map((file) => [layerKey(file), layerKey(file) === chosenKey])
    );
}

function getDatasetProblem(initialDatasets: IDataset[], viewer: ComboViewer, selected: IDataset[]): string {
    if (new Set(initialDatasets.map(subjectKey)).size !== 1) return 'Choose datasets from exactly one subject.';
    if (initialDatasets.some((dataset) => !roleFor(dataset, viewer))) {
        return viewer === 'itksnap'
            ? 'Choose T1w, DWI, T2w, tensor, mask, or parcellation datasets only.'
            : 'Choose anat/t1w, dwi, tensor, track/tck, tcks, and csd datasets only.';
    }
    return selectionError(selected, viewer);
}

export function getSelectionProblem({
    initialDatasets,
    viewer,
    selected,
    availableFiles,
    scene,
    isFilesSettled,
}: {
    initialDatasets: IDataset[];
    viewer: ComboViewer;
    selected: IDataset[];
    availableFiles: SceneLayer[];
    scene: MrViewScene;
    isFilesSettled: boolean;
}): string {
    let problem = getDatasetProblem(initialDatasets, viewer, selected);
    if (!problem && isFilesSettled) {
        const missing = selected.filter((dataset) => !availableFiles.some((file) => file.datasetId === dataset._id));
        if (missing.length)
            problem = `No supported image files were found in: ${missing.map((dataset) => `${datasetLabel(dataset)} (${dataset._id})`).join(', ')}. Try refreshing the file list or deselect these datasets.`;
        else
            try {
                validateScene(scene, viewer);
            } catch (reason) {
                problem = (reason as Error).message;
            }
    }
    return problem;
}

export function getLayerSectionText(role: LayerRole, isItk: boolean) {
    if (role === 'overlay') {
        return {
            heading: 'Additional images',
            description: 'Select a dataset, then choose the images to load.',
            emptyLabel: isItk ? 'additional image' : 'tensor',
        };
    }
    if (isItk) {
        return {
            heading: 'Masks and parcellations',
            description: 'Choose how to open each mask or parcellation. Segmentation is selected by default.',
            emptyLabel: 'segmentation',
        };
    }
    if (role === 'odf') {
        return {
            heading: 'CSD fiber orientations',
            description: 'Select CSD lmax files to display as spherical-harmonic ODFs over the background image.',
            emptyLabel: 'CSD',
        };
    }
    return {
        heading: 'Tractography',
        description: 'Select the bundles you want to explore alongside the anatomy.',
        emptyLabel: 'tract',
    };
}

const itkRoleLabels = { base: 'base image', overlay: 'additional image', segmentation: 'segmentation' };

export function getSceneSummaryText(
    layers: SceneLayer[],
    size: { bytes: number; unknown: number },
    isItk: boolean
): string {
    const counts = isItk
        ? (['base', 'overlay', 'segmentation'] as const)
              .map((role) => {
                  const count = layers.filter((layer) => layer.role === role).length;
                  return `${count} ${itkRoleLabels[role]}${count === 1 ? '' : 's'}`;
              })
              .join(' · ')
        : `${layers.filter((layer) => layer.role !== 'base').length} images, CSD files, and tracts`;
    return `${counts} · ${formatBytes(size.bytes)}${size.unknown ? ' + unknown sizes' : ''}`;
}
