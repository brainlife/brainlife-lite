import {
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    Typography,
} from '@mui/material';
import { Layers } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { projectQueries } from '@/domains/project/projectQueries';
import { useCompatibleViewerSelection } from '@/features/ProjectData/hooks/useCompatibleViewerSelection';
import { useCompatibleViewerSession } from '@/features/ProjectData/hooks/useCompatibleViewerSession';
import { ComboViewer, viewerName } from '@/features/ProjectData/compatibleViewerScene';
import CompatibleViewerBaseImage from './CompatibleViewerBaseImage';
import { getLayerSections, getSceneSummaryText } from './CompatibleViewerDialog.helpers';
import CompatibleViewerLayerSection from './CompatibleViewerLayerSection';
import CompatibleViewerSelectionStatus from './CompatibleViewerSelectionStatus';
import CompatibleViewerSelectionSummary from './CompatibleViewerSelectionSummary';
import CompatibleViewerSessionStatus from './CompatibleViewerSessionStatus';

export default function CompatibleViewerDialog({
    projectId,
    initialDatasets,
    onClose,
    viewer = 'mrview',
}: {
    viewer?: ComboViewer;
    projectId: string;
    initialDatasets: IDataset[];
    onClose: () => void;
}) {
    const name = viewerName(viewer);
    const isItk = viewer === 'itksnap';
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const session = useCompatibleViewerSession({ projectId, viewer, hasProject: !!project });
    const selection = useCompatibleViewerSelection({ projectId, initialDatasets, viewer });
    const { locked, url, taskId, stopping, busy } = session;
    const { files, problem, scene } = selection;

    const handleLoadModeChange = (datasetId: string, isAdditionalImage: boolean) => {
        selection.onLoadModeChange(datasetId, isAdditionalImage);
        session.clearError();
    };
    const handleClose = () => {
        if (!locked) onClose();
    };

    return (
        <Dialog
            open
            onClose={handleClose}
            fullWidth
            fullScreen={!!url}
            maxWidth="lg"
            aria-labelledby="combo-title"
            slotProps={{
                paper: {
                    elevation: 0,
                    sx: url
                        ? { bgcolor: 'background.default' }
                        : { maxWidth: 1120, borderRadius: 3, bgcolor: 'background.default' },
                },
            }}
        >
            <DialogTitle id="combo-title" sx={url ? { py: 1, px: 2 } : { px: { xs: 2, sm: 3 }, pt: 3, pb: 2 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                    <Box
                        sx={{ display: 'flex', p: 1, borderRadius: 2, bgcolor: 'action.hover', color: 'primary.main' }}
                    >
                        <Layers size={22} />
                    </Box>
                    <span>{url ? `${name} workspace` : `Set up ${name}`}</span>
                    {url && <Chip size="small" label={name} />}
                    {url && (
                        <Button href={url} target="_blank" rel="noopener noreferrer" sx={{ ml: 'auto !important' }}>
                            Open in new tab
                        </Button>
                    )}
                </Stack>
                {!url && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {isItk
                            ? 'Choose a base image, additional images, and masks or parcellations for one subject. Segmentation geometry is checked before launch; possible mismatches show warnings and do not block the viewer.'
                            : 'Choose the background image, scalar maps, CSD, and tracks for one subject’s workspace.'}
                    </Typography>
                )}
            </DialogTitle>
            <DialogContent
                dividers
                sx={
                    url
                        ? { p: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }
                        : { p: { xs: 2, sm: 3 }, bgcolor: 'background.default' }
                }
            >
                {!url && (
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
                            gap: 2,
                            alignItems: 'start',
                            '& > *': { gridColumn: '1 / -1' },
                            '& > section': { gridColumn: { xs: '1 / -1', md: 'span 1' } },
                        }}
                    >
                        <CompatibleViewerSelectionSummary group={selection.group} size={selection.size} />
                        <CompatibleViewerBaseImage
                            viewer={viewer}
                            base={selection.base}
                            locked={locked}
                            datasets={selection.current}
                            availableFiles={selection.availableFiles}
                            sceneLayers={scene.layers}
                            onBaseChange={selection.onBaseChange}
                            onBaseFileChange={selection.onBaseFileChange}
                        />
                        {getLayerSections(viewer).map((role) => (
                            <CompatibleViewerLayerSection
                                key={role}
                                role={role}
                                isItk={isItk}
                                locked={locked}
                                datasets={selection.current}
                                selectedRole={selection.selectedRole}
                                chosen={selection.chosen}
                                availableFiles={selection.availableFiles}
                                sceneLayers={scene.layers}
                                isLayerEnabled={selection.isLayerEnabled}
                                additionalImages={selection.additionalImages}
                                showTensorOnStart={selection.showTensorOnStart}
                                error={session.error}
                                onDatasetToggle={selection.onDatasetToggle}
                                onFileToggle={selection.onFileToggle}
                                onLoadModeChange={handleLoadModeChange}
                                onShowTensorOnStartChange={selection.onShowTensorOnStartChange}
                            />
                        ))}
                        <CompatibleViewerSelectionStatus related={selection.related} files={files} problem={problem} />
                    </Box>
                )}
                <CompatibleViewerSessionStatus
                    url={url}
                    error={session.error}
                    progress={session.progress}
                    compatibilityWarnings={session.compatibilityWarnings}
                    workerPreflight={session.worker.data}
                />
                {url && (
                    <Box
                        component="iframe"
                        title={`Combined ${name} desktop`}
                        src={url}
                        allow="fullscreen"
                        allowFullScreen
                        sx={{ width: '100%', flex: '1 1 0', minHeight: 0, border: 0, display: 'block' }}
                    />
                )}
            </DialogContent>
            <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: url ? 0.5 : 2, flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ mr: 'auto' }}>
                    {url ? `Toggle layers inside ${name}.` : getSceneSummaryText(scene.layers, selection.size, isItk)}{' '}
                    Sessions last up to one hour.
                </Typography>
                {taskId && (
                    <Button onClick={() => void session.stop()} disabled={stopping}>
                        {stopping ? 'Stopping…' : 'Stop session'}
                    </Button>
                )}
                <Button onClick={handleClose} disabled={locked}>
                    Close
                </Button>
                {!url && (
                    <Button
                        variant="contained"
                        startIcon={busy ? <CircularProgress size={16} color="inherit" /> : <Layers size={16} />}
                        onClick={() => void session.launch(scene, problem)}
                        disabled={
                            locked || !!problem || !project || files.isPending || files.isFetching || files.isError
                        }
                    >
                        {busy ? `Starting ${name}…` : `Open in ${name}`}
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
}
