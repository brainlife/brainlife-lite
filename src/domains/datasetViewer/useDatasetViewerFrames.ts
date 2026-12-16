import { useState } from 'react';
import type { JsonViewerFile } from '@/domains/datatype/jsonViewer';
import type { OmeZarrDisplayMetadata, OmeZarrDisplaySettings } from '@/lib/neuroglancer.utils';
import type { AwsBatchOutputSource } from './AwsBatchOutputViewer';
import type { DirectNiiVueSource, DirectTiffSource } from './datasetViewerSources';
import {
    formatViewerFrameError,
    resetOmeZarrFrameContrast,
    updateOmeZarrFrameDisplay,
} from './VisualizeDatatypeButton.helpers';

export type DatasetViewerFrameState = {
    path?: string;
    directNiiVue?: DirectNiiVueSource;
    directTiff?: DirectTiffSource;
    directJson?: JsonViewerFile[];
    directAws?: AwsBatchOutputSource;
    omeZarr?: {
        source: string;
        metadata: OmeZarrDisplayMetadata;
        display: OmeZarrDisplaySettings;
    };
    reloadToken?: number;
    loading: boolean;
    error: string | null;
};

export default function useDatasetViewerFrames(viewerName: string) {
    const [viewerFrames, setViewerFrames] = useState<Record<string, DatasetViewerFrameState>>({});
    const [displayMenuAnchor, setDisplayMenuAnchor] = useState<HTMLElement | null>(null);
    const [displayMenuDatasetId, setDisplayMenuDatasetId] = useState<string | null>(null);

    const setViewerFrameState = (datasetId: string, next: Partial<DatasetViewerFrameState>) => {
        setViewerFrames((current) => ({
            ...current,
            [datasetId]: {
                path: current[datasetId]?.path,
                directNiiVue: current[datasetId]?.directNiiVue,
                directTiff: current[datasetId]?.directTiff,
                directJson: current[datasetId]?.directJson,
                omeZarr: current[datasetId]?.omeZarr,
                reloadToken: current[datasetId]?.reloadToken,
                loading: current[datasetId]?.loading ?? false,
                error: current[datasetId]?.error ?? null,
                ...next,
            },
        }));
    };

    const displayMenuFrame = displayMenuDatasetId ? viewerFrames[displayMenuDatasetId] : undefined;
    const handleOmeZarrDisplayChange = (update: Partial<OmeZarrDisplaySettings>) => {
        if (!displayMenuDatasetId) return;
        setViewerFrames((current) => updateOmeZarrFrameDisplay(current, displayMenuDatasetId, update));
    };

    const handleOmeZarrContrastReset = () => {
        if (!displayMenuDatasetId) return;
        setViewerFrames((current) => resetOmeZarrFrameContrast(current, displayMenuDatasetId));
        setDisplayMenuAnchor(null);
    };

    const handleDisplayMenuOpen = (datasetId: string, anchor: HTMLElement) => {
        setDisplayMenuDatasetId(datasetId);
        setDisplayMenuAnchor(anchor);
    };

    return {
        viewerFrames,
        setViewerFrames,
        setViewerFrameState,
        displayMenuAnchor,
        displayMenuFrame,
        handleDisplayMenuOpen,
        handleDisplayMenuClose: () => setDisplayMenuAnchor(null),
        handleOmeZarrDisplayChange,
        handleOmeZarrContrastReset,
        handlePanelFrameLoad: (datasetId: string) => setViewerFrameState(datasetId, { loading: false }),
        handlePanelFrameError: (datasetId: string) =>
            setViewerFrameState(datasetId, { loading: false, error: formatViewerFrameError(viewerName) }),
    };
}
