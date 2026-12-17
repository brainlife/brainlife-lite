import { useMemo, useState } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { datasetQueries } from '@/domains/dataset/datasetQueries';
import {
    buildScene,
    chooseBaseFileChoices,
    getInitialBaseId,
    getInitialShowTensorOnStart,
    getSelectionProblem,
    isLayerEnabledByDefault,
} from '@/features/ProjectData/components/CompatibleViewerDialog.helpers';
import {
    COMBO_TYPES,
    ComboViewer,
    datatypeName,
    ITKSNAP_TYPES,
    layerFiles,
    layerKey,
    roleFor,
    SceneLayer,
    sceneSize,
    subjectKey,
} from '@/features/ProjectData/compatibleViewerScene';

export function useCompatibleViewerSelection({
    projectId,
    initialDatasets,
    viewer,
}: {
    projectId: string;
    initialDatasets: IDataset[];
    viewer: ComboViewer;
}) {
    const isItk = viewer === 'itksnap';
    const group = subjectKey(initialDatasets[0] || {});
    const [chosen, setChosen] = useState(initialDatasets.map((dataset) => dataset._id!));
    const [base, setBase] = useState(() => getInitialBaseId(initialDatasets, viewer));
    const [showTensorOnStart, setShowTensorOnStart] = useState(() =>
        getInitialShowTensorOnStart(initialDatasets, viewer)
    );
    const [additionalImages, setAdditionalImages] = useState<Record<string, boolean>>({});
    const [fileChoices, setFileChoices] = useState<Record<string, boolean>>({});

    const related = useQuery({
        ...datasetQueries.subjectDatasets(projectId, group),
        select: (datasets) =>
            datasets.filter((dataset) => (isItk ? ITKSNAP_TYPES : COMBO_TYPES).includes(datatypeName(dataset))),
    });
    const datasets = useMemo(
        () => [
            ...new Map([...initialDatasets, ...(related.data || [])].map((dataset) => [dataset._id, dataset])).values(),
        ],
        [initialDatasets, related.data]
    );
    const current = datasets.filter((dataset) => subjectKey(dataset) === group);
    const selectedRole = (dataset: IDataset) => roleFor(dataset, viewer, base);
    const selected = current.filter(
        (dataset) => roleFor(dataset, viewer) && (dataset._id === base || chosen.includes(dataset._id!))
    );
    // Cache inventories per dataset, rather than a role-filtered snapshot of the whole selection.
    // Newly selected datasets load independently; datatype metadata can arrive separately.
    const inventories = useQueries({
        queries: selected.map((dataset) => ({
            ...datasetQueries.viewerFiles(projectId, dataset),
            placeholderData: undefined,
        })),
    });
    const files = {
        isPending: inventories.some((query) => query.isPending),
        isFetching: inventories.some((query) => query.isFetching),
        isError: inventories.some((query) => query.isError),
        error: inventories.find((query) => query.isError)?.error,
        refetch: () => Promise.all(inventories.map((query) => query.refetch())),
    };
    const availableFiles = selected.flatMap((dataset, index) => {
        const query = inventories[index];
        return query.isSuccess ? layerFiles(dataset, query.data ?? undefined, viewer, base) : [];
    });
    const isLayerEnabled = (layer: SceneLayer) =>
        fileChoices[layerKey(layer)] ?? isLayerEnabledByDefault(layer, availableFiles, selected);
    const scene = buildScene(availableFiles.filter(isLayerEnabled), additionalImages, isItk, showTensorOnStart);
    const size = sceneSize(scene.layers);
    const problem = getSelectionProblem({
        initialDatasets,
        viewer,
        selected,
        availableFiles,
        scene,
        isFilesSettled: !files.isPending && !files.isFetching && !files.isError,
    });

    const handleBaseChange = (datasetId: string) => {
        setBase(datasetId);
        setFileChoices({});
    };
    const handleDatasetToggle = (datasetId: string, checked: boolean) =>
        setChosen((previous) => (checked ? [...previous, datasetId] : previous.filter((id) => id !== datasetId)));
    const handleFileToggle = (key: string, checked: boolean) =>
        setFileChoices((previous) => ({ ...previous, [key]: checked }));
    const handleBaseFileChange = (key: string) =>
        setFileChoices((previous) => ({ ...previous, ...chooseBaseFileChoices(availableFiles, key) }));
    const handleLoadModeChange = (datasetId: string, isAdditionalImage: boolean) =>
        setAdditionalImages((previous) => ({ ...previous, [datasetId]: isAdditionalImage }));

    return {
        group,
        chosen,
        base,
        showTensorOnStart,
        additionalImages,
        related,
        current,
        selectedRole,
        files,
        availableFiles,
        isLayerEnabled,
        scene,
        size,
        problem,
        onShowTensorOnStartChange: setShowTensorOnStart,
        onBaseChange: handleBaseChange,
        onDatasetToggle: handleDatasetToggle,
        onFileToggle: handleFileToggle,
        onBaseFileChange: handleBaseFileChange,
        onLoadModeChange: handleLoadModeChange,
    };
}
