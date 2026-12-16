import { Box, Card, CardContent, LinearProgress, Snackbar, Typography } from '@mui/material';
import prettyBytes from 'pretty-bytes';
import type { DownloadProgress } from '../ProjectDataS3.helpers';

interface S3DownloadProgressSnackbarProps {
    open: boolean;
    downloadProgress: DownloadProgress | undefined;
    onClose: () => void;
}

function S3DownloadProgressSnackbar({ open, downloadProgress, onClose }: S3DownloadProgressSnackbarProps) {
    return (
        <Snackbar
            open={open}
            onClose={(_, reason) => {
                if (reason === 'clickaway') return;
                onClose();
            }}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
            <Card
                sx={{
                    bgcolor: 'background.paper',
                    color: 'text.primary',
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    boxShadow: 4,
                }}
            >
                <CardContent sx={{ padding: '0.75rem 1rem !important', minWidth: 320, maxWidth: 320 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                        Downloading
                    </Typography>
                    <LinearProgress
                        variant={
                            typeof downloadProgress?.percentageComplete === 'number' ? 'determinate' : 'indeterminate'
                        }
                        value={
                            typeof downloadProgress?.percentageComplete === 'number'
                                ? downloadProgress?.percentageComplete
                                : undefined
                        }
                        sx={{
                            height: 8,
                            borderRadius: 999,
                            mb: 0.75,
                            bgcolor: 'action.hover',
                            '& .MuiLinearProgress-bar': {
                                borderRadius: 999,
                            },
                        }}
                    />
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                            {downloadProgress?.total
                                ? `${prettyBytes(downloadProgress?.progress || 0)} / ${prettyBytes(downloadProgress.total)}`
                                : `${prettyBytes(downloadProgress?.progress || 0)} received`}
                        </Typography>
                        {typeof downloadProgress?.percentageComplete === 'number' && (
                            <Typography variant="caption" sx={{ fontWeight: 700 }}>
                                {downloadProgress?.percentageComplete}%
                            </Typography>
                        )}
                    </Box>
                </CardContent>
            </Card>
        </Snackbar>
    );
}

export default S3DownloadProgressSnackbar;
