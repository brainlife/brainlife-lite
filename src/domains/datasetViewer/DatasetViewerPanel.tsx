import { Alert, Box, CircularProgress } from '@mui/material';
import { IDataset } from '@/domains/dataset/Dataset.model';
import NiiVueViewer from '@/ui/NiiVue/NiiVueViewer';
import TiffImageViewer from '@/ui/TiffImageViewer';
import JsonDatatypeViewer from './JsonDatatypeViewer';
import AwsBatchOutputViewer from './AwsBatchOutputViewer';
import DatasetViewerPanelHeader from './DatasetViewerPanelHeader';
import { ComparisonCode } from './datasetViewer.helpers';
import { DatasetViewerFrameState } from './useDatasetViewerFrames';

function DatasetViewerFrame({
    itemId,
    frame,
    viewerTitle,
    onFrameLoad,
    onFrameError,
}: {
    itemId: string;
    frame: DatasetViewerFrameState | undefined;
    viewerTitle: string;
    onFrameLoad: (datasetId: string) => void;
    onFrameError: (datasetId: string) => void;
}) {
    if (frame?.directJson) {
        return <JsonDatatypeViewer key={`${itemId}-${frame.reloadToken || 0}`} files={frame.directJson} />;
    }
    if (frame?.directAws) {
        return <AwsBatchOutputViewer key={`${itemId}-${frame.reloadToken || 0}`} source={frame.directAws} />;
    }
    if (frame?.directNiiVue) {
        return (
            <NiiVueViewer
                fileUrl={frame.directNiiVue.fileUrl}
                fileName={frame.directNiiVue.fileName}
                isMask={frame.directNiiVue.isMask}
                isCsd={frame.directNiiVue.isCsd}
                isOmeZarr={frame.directNiiVue.isOmeZarr}
                meshSources={frame.directNiiVue.meshSources}
                meshCollectionLabel={frame.directNiiVue.meshCollectionLabel}
            />
        );
    }
    if (frame?.directTiff) {
        return (
            <TiffImageViewer
                fileUrl={frame.directTiff.fileUrl}
                fileName={frame.directTiff.fileName}
                fileSize={frame.directTiff.fileSize}
            />
        );
    }
    if (frame?.path) {
        return (
            <iframe
                key={`${itemId}-${frame.reloadToken || 0}`}
                title={`${viewerTitle || 'Dataset Viewer'} - ${itemId}`}
                src={frame.path}
                style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                }}
                allow="clipboard-read; clipboard-write; fullscreen"
                onLoad={() => onFrameLoad(itemId)}
                onError={() => onFrameError(itemId)}
            />
        );
    }
    return null;
}

export default function DatasetViewerPanel({
    itemId,
    item,
    frame,
    selectedIndex,
    renderedCount,
    panelCount,
    focusedDatasetId,
    isPresentationMode,
    isDenseCompareView,
    comparisonCode,
    viewerTitle,
    onFocusToggle,
    onFocusToggleRef,
    onDisplayMenuOpen,
    onFrameLoad,
    onFrameError,
}: {
    itemId: string;
    item: IDataset;
    frame: DatasetViewerFrameState | undefined;
    selectedIndex: number;
    renderedCount: number;
    panelCount: number;
    focusedDatasetId: string | null;
    isPresentationMode: boolean;
    isDenseCompareView: boolean;
    comparisonCode: ComparisonCode | undefined;
    viewerTitle: string;
    onFocusToggle: (datasetId: string) => void;
    onFocusToggleRef: (datasetId: string, buttonElement: HTMLButtonElement | null) => void;
    onDisplayMenuOpen: (datasetId: string, anchor: HTMLElement) => void;
    onFrameLoad: (datasetId: string) => void;
    onFrameError: (datasetId: string) => void;
}) {
    const isSelectedPanel = selectedIndex >= 0;
    const isThirdPanel = !focusedDatasetId && panelCount === 3 && selectedIndex === 2;
    const isFocused = focusedDatasetId === itemId;
    const isHiddenByFocus = isSelectedPanel && !!focusedDatasetId && !isFocused;
    const isHiddenDeselected = !isSelectedPanel;

    return (
        <Box
            sx={{
                order: isSelectedPanel ? selectedIndex : renderedCount + 1,
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
                position: 'relative',
                overflow: 'hidden',
                bgcolor: 'background.default',
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                ...(isThirdPanel ? { gridColumn: '1 / span 2' } : {}),
                ...(isFocused
                    ? {
                          gridColumn: '1 / -1',
                          gridRow: '1 / -1',
                          zIndex: 2,
                      }
                    : {}),
                ...(isHiddenByFocus
                    ? {
                          display: 'none',
                      }
                    : {}),
                ...(isHiddenDeselected
                    ? {
                          display: 'none',
                      }
                    : {}),
            }}
        >
            {!isPresentationMode ? (
                <DatasetViewerPanelHeader
                    itemId={itemId}
                    item={item}
                    comparisonCode={comparisonCode}
                    isSelectedPanel={isSelectedPanel}
                    panelCount={panelCount}
                    isDenseCompareView={isDenseCompareView}
                    isFocused={isFocused}
                    hasOmeZarr={!!frame?.omeZarr}
                    onFocusToggle={onFocusToggle}
                    onFocusToggleRef={onFocusToggleRef}
                    onDisplayMenuOpen={onDisplayMenuOpen}
                />
            ) : null}
            <Box sx={{ flexGrow: 1, minHeight: 0, position: 'relative' }}>
                {frame?.loading ? (
                    <Box
                        sx={{
                            position: 'absolute',
                            inset: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: 'rgba(255,255,255,0.6)',
                            zIndex: 1,
                        }}
                    >
                        <CircularProgress size={24} />
                    </Box>
                ) : null}
                {frame?.error ? (
                    <Box sx={{ p: 1 }}>
                        <Alert severity="error">{frame.error}</Alert>
                    </Box>
                ) : null}
                <DatasetViewerFrame
                    itemId={itemId}
                    frame={frame}
                    viewerTitle={viewerTitle}
                    onFrameLoad={onFrameLoad}
                    onFrameError={onFrameError}
                />
            </Box>
        </Box>
    );
}
