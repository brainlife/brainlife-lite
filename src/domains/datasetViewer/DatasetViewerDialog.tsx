import { Alert, Box, CircularProgress, Modal, Typography } from '@mui/material';
import NiiVueViewer from '@/ui/NiiVue/NiiVueViewer';
import JsonDatatypeViewer from './JsonDatatypeViewer';
import AwsBatchOutputViewer from './AwsBatchOutputViewer';
import DatasetViewerSidebar from './DatasetViewerSidebar';
import DatasetViewerDialogHeader from './DatasetViewerDialogHeader';
import DatasetViewerPanel from './DatasetViewerPanel';
import { MAX_COMPARE_DATASETS } from './VisualizeDatatypeButton.consts';
import { DatasetViewer } from './useDatasetViewer';

export default function DatasetViewerDialog({ viewer }: { viewer: DatasetViewer }) {
    const {
        viewerModal,
        selectedDataset,
        directJson,
        directTaskNiiVue,
        directAws,
        bossDBOverlayPath,
        isPresentationMode,
        isDenseCompareView,
    } = viewer;

    return (
        <Modal
            open={viewerModal.isOpen}
            onClose={viewer.handleViewerModalClose}
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <Box
                sx={{
                    width: '95vw',
                    height: '95vh',
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                    boxShadow: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                }}
            >
                <DatasetViewerDialogHeader
                    title={viewer.modalTitleText}
                    hasSelectedDataset={!!selectedDataset}
                    showSidebar={viewer.showSidebar}
                    isPresentationMode={isPresentationMode}
                    primaryModalPath={viewer.primaryModalPath}
                    onSidebarToggle={viewer.handleSidebarToggle}
                    onPresentationModeToggle={viewer.handlePresentationModeToggle}
                    onOpenInNewWindow={viewer.handleOpenInNewWindow}
                    onClose={viewer.closeViewerModal}
                />
                <Box sx={{ flexGrow: 1, minHeight: 0 }}>
                    {selectedDataset && viewer.hasLoadingFrames ? (
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ px: 2, pt: 0.75, pb: 0.25, display: 'block' }}
                        >
                            Loading selected datasets...
                        </Typography>
                    ) : null}
                    <Box sx={{ display: 'flex', height: '100%', flexDirection: { xs: 'column', md: 'row' } }}>
                        {selectedDataset && viewer.showSidebar ? (
                            <DatasetViewerSidebar
                                datasets={viewer.compatibleDatasets}
                                selectedDatasetIds={viewer.selectedDatasetIds}
                                onToggleDataset={(targetDataset) =>
                                    void viewer.handleToggleDatasetFromSidebar(targetDataset)
                                }
                                activeViewerOption={viewer.selectedOption}
                                maxSelected={MAX_COMPARE_DATASETS}
                                compact={isDenseCompareView}
                                comparisonCodesByDatasetId={viewer.comparisonCodesByDatasetId}
                            />
                        ) : null}
                        <Box sx={{ flexGrow: 1, minWidth: 0, position: 'relative' }}>
                            {viewer.viewerIsLoading && !selectedDataset && (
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
                                    <CircularProgress size={28} />
                                </Box>
                            )}
                            {viewer.viewerError ? (
                                <Box sx={{ p: 2 }}>
                                    <Alert severity="error">{viewer.viewerError}</Alert>
                                </Box>
                            ) : null}
                            {selectedDataset && bossDBOverlayPath ? (
                                <iframe
                                    key={bossDBOverlayPath}
                                    title={`${viewerModal.title || 'Neuroglancer'} - BossDB overlay`}
                                    src={bossDBOverlayPath}
                                    style={{ width: '100%', height: '100%', border: 'none' }}
                                    allow="clipboard-read; clipboard-write; fullscreen"
                                />
                            ) : selectedDataset ? (
                                <Box
                                    sx={{
                                        display: 'grid',
                                        ...viewer.panelGridTemplate,
                                        gap: isPresentationMode ? 0.25 : isDenseCompareView ? 0.5 : 1,
                                        p: isPresentationMode ? 0.25 : isDenseCompareView ? 0.5 : 1,
                                        height: '100%',
                                        boxSizing: 'border-box',
                                    }}
                                >
                                    {viewer.renderedDatasetIds.map((itemId) => {
                                        const item = viewer.compatibleDatasetById.get(itemId);
                                        if (!item) return null;

                                        return (
                                            <DatasetViewerPanel
                                                key={itemId}
                                                itemId={itemId}
                                                item={item}
                                                frame={viewer.viewerFrames[itemId]}
                                                selectedIndex={viewer.selectedDatasetIds.indexOf(itemId)}
                                                renderedCount={viewer.renderedDatasetIds.length}
                                                panelCount={viewer.panelCount}
                                                focusedDatasetId={viewer.focusedDatasetId}
                                                isPresentationMode={isPresentationMode}
                                                isDenseCompareView={isDenseCompareView}
                                                comparisonCode={viewer.comparisonCodesByDatasetId[itemId]}
                                                viewerTitle={viewerModal.title}
                                                onFocusToggle={viewer.handlePanelFocusToggle}
                                                onFocusToggleRef={viewer.handlePanelFocusToggleRef}
                                                onDisplayMenuOpen={viewer.handleDisplayMenuOpen}
                                                onFrameLoad={viewer.handlePanelFrameLoad}
                                                onFrameError={viewer.handlePanelFrameError}
                                            />
                                        );
                                    })}
                                </Box>
                            ) : directJson ? (
                                <JsonDatatypeViewer files={directJson} />
                            ) : directTaskNiiVue ? (
                                <NiiVueViewer {...directTaskNiiVue} />
                            ) : directAws ? (
                                <AwsBatchOutputViewer
                                    key={`${directAws.taskId}:${directAws.subdir}:${directAws.mode}`}
                                    source={directAws}
                                />
                            ) : viewerModal.path ? (
                                <iframe
                                    title={viewerModal.title || 'Dataset Viewer'}
                                    src={viewerModal.path}
                                    style={{ width: '100%', height: '100%', border: 'none' }}
                                    allow="clipboard-read; clipboard-write; fullscreen"
                                    onLoad={viewer.handleModalFrameLoad}
                                    onError={viewer.handleModalFrameError}
                                />
                            ) : null}
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Modal>
    );
}
