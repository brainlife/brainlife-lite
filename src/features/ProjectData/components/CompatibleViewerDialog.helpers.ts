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
    let problem =
        new Set(initialDatasets.map(subjectKey)).size !== 1
            ? 'Choose datasets from exactly one subject.'
            : initialDatasets.some((dataset) => !roleFor(dataset, viewer))
              ? viewer === 'itksnap'
                  ? 'Choose T1w, DWI, T2w, tensor, mask, or parcellation datasets only.'
                  : 'Choose anat/t1w, dwi, tensor, track/tck, tcks, and csd datasets only.'
              : selectionError(selected, viewer);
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
    return {
        heading:
            role === 'overlay'
                ? 'Additional images'
                : isItk
                  ? 'Masks and parcellations'
                  : role === 'odf'
                    ? 'CSD fiber orientations'
                    : 'Tractography',
        description:
            role === 'overlay'
                ? 'Select a dataset, then choose the images to load.'
                : isItk
                  ? 'Choose how to open each mask or parcellation. Segmentation is selected by default.'
                  : role === 'odf'
                    ? 'Select CSD lmax files to display as spherical-harmonic ODFs over the background image.'
                    : 'Select the bundles you want to explore alongside the anatomy.',
        emptyLabel:
            role === 'overlay'
                ? isItk
                    ? 'additional image'
                    : 'tensor'
                : isItk
                  ? 'segmentation'
                  : role === 'odf'
                    ? 'CSD'
                    : 'tract',
    };
}

export function getSceneSummaryText(
    layers: SceneLayer[],
    size: { bytes: number; unknown: number },
    isItk: boolean
): string {
    const counts = isItk
        ? (['base', 'overlay', 'segmentation'] as const)
              .map((role) => {
                  const count = layers.filter((layer) => layer.role === role).length;
                  const label =
                      role === 'base' ? 'base image' : role === 'overlay' ? 'additional image' : 'segmentation';
                  return `${count} ${label}${count === 1 ? '' : 's'}`;
              })
              .join(' · ')
        : `${layers.filter((layer) => layer.role !== 'base').length} images, CSD files, and tracts`;
    return `${counts} · ${formatBytes(size.bytes)}${size.unknown ? ' + unknown sizes' : ''}`;
}
