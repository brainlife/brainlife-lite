import type { usePublicationDownloads } from '@/features/PublicationPage/hooks/usePublicationDownloads';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';
import * as treeSx from './PublicationPathTree.consts';

interface PublicationDownloadDialogProps {
    downloads: Pick<
        ReturnType<typeof usePublicationDownloads>,
        | 'pendingDownload'
        | 'collectionKey'
        | 'collectionStatus'
        | 'pickerError'
        | 'downloadError'
        | 'dismissPendingDownload'
        | 'startPendingDownload'
        | 'cancelDownload'
    >;
}

function PublicationDownloadDialog({ downloads }: PublicationDownloadDialogProps) {
    const {
        pendingDownload,
        collectionKey,
        collectionStatus,
        pickerError,
        downloadError,
        dismissPendingDownload: onDismiss,
        startPendingDownload: onStart,
        cancelDownload: onCancel,
    } = downloads;
    return (
        <>
            <Dialog
                open={pendingDownload !== null}
                onClose={() => {
                    if (!collectionKey) onDismiss();
                }}
                aria-labelledby="publication-download-title"
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle id="publication-download-title">Download {pendingDownload?.name}</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        For large downloads, create or select a subfolder such as Downloads/Brainlife. Your browser
                        blocks selecting the entire Downloads or Desktop folder. In the folder picker, use New Folder to
                        create one, then select it.
                    </DialogContentText>
                    <DialogContentText sx={{ mt: 2 }}>
                        Files keep their folder structure. Keep this page open until the download finishes. For
                        downloads up to 256 MB, you can download a ZIP without granting folder access.
                    </DialogContentText>
                    {pickerError && (
                        <DialogContentText role="alert" color="error" sx={{ mt: 2 }}>
                            {pickerError}
                        </DialogContentText>
                    )}
                </DialogContent>
                <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }}>
                    <Button disabled={collectionKey !== null} onClick={onDismiss}>
                        Cancel
                    </Button>
                    <Button disabled={collectionKey !== null} onClick={() => onStart('zip')}>
                        Download ZIP
                    </Button>
                    <Button variant="contained" disabled={collectionKey !== null} onClick={() => onStart('folder')}>
                        Choose subfolder
                    </Button>
                </DialogActions>
            </Dialog>
            {collectionStatus && (
                <Box sx={treeSx.status} role="status">
                    <span>{collectionStatus}</span>
                    {collectionKey !== null && (
                        <Box component="button" type="button" sx={treeSx.statusNav} onClick={onCancel}>
                            Cancel
                        </Box>
                    )}
                </Box>
            )}
            {downloadError && (
                <Box sx={treeSx.warning} role="alert">
                    {downloadError}
                </Box>
            )}
        </>
    );
}

export default PublicationDownloadDialog;
