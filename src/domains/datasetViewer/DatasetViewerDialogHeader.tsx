import { Box, Button, IconButton, Typography } from '@mui/material';
import { Close, OpenInNew, ViewSidebar } from '@mui/icons-material';

export default function DatasetViewerDialogHeader({
    title,
    hasSelectedDataset,
    showSidebar,
    isPresentationMode,
    primaryModalPath,
    onSidebarToggle,
    onPresentationModeToggle,
    onOpenInNewWindow,
    onClose,
}: {
    title: string;
    hasSelectedDataset: boolean;
    showSidebar: boolean;
    isPresentationMode: boolean;
    primaryModalPath: string | null | undefined;
    onSidebarToggle: () => void;
    onPresentationModeToggle: () => void;
    onOpenInNewWindow: () => void;
    onClose: () => void;
}) {
    return (
        <Box
            sx={{
                p: 2,
                borderBottom: 1,
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
            }}
        >
            <Typography variant="h6" component="div" sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {title}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {hasSelectedDataset ? (
                    <Button
                        size="small"
                        variant={showSidebar ? 'outlined' : 'contained'}
                        startIcon={<ViewSidebar fontSize="small" />}
                        aria-label={showSidebar ? 'Hide dataset comparison panel' : 'Show dataset comparison panel'}
                        onClick={onSidebarToggle}
                    >
                        {showSidebar ? 'Hide panel' : 'Show panel'}
                    </Button>
                ) : null}
                {hasSelectedDataset ? (
                    <Button
                        size="small"
                        variant={isPresentationMode ? 'contained' : 'outlined'}
                        aria-label={isPresentationMode ? 'Disable presentation mode' : 'Enable presentation mode'}
                        onClick={onPresentationModeToggle}
                    >
                        {isPresentationMode ? 'Exit presentation' : 'Presentation'}
                    </Button>
                ) : null}
                <Button
                    size="small"
                    startIcon={<OpenInNew fontSize="small" />}
                    aria-label="Open current viewer in a new window"
                    disabled={!primaryModalPath}
                    onClick={onOpenInNewWindow}
                >
                    Open in new window
                </Button>
                <IconButton aria-label="Close viewer modal" onClick={onClose}>
                    <Close />
                </IconButton>
            </Box>
        </Box>
    );
}
