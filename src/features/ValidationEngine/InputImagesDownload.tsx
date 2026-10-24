import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Box, Button, LinearProgress, Stack, Typography } from '@mui/material';
import { Download } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { engineApi } from './validationEngine';

export default function InputImagesDownload({ compact = false }: { compact?: boolean }) {
    const { auth } = useAuth();
    const manifest = useQuery({
        queryKey: ['validation-engine', 'input-images', auth.payload.sub],
        queryFn: engineApi.inputManifest,
        staleTime: 60000,
        retry: false,
    });
    const [downloading, setDownloading] = useState(false);
    const [bytes, setBytes] = useState(0);
    const [error, setError] = useState('');
    const [ready, setReady] = useState(false);
    const controller = useRef<AbortController>();
    useEffect(() => () => controller.current?.abort(), []);
    const download = async () => {
        if (!manifest.data || controller.current) return;
        const request = new AbortController();
        controller.current = request;
        setDownloading(true);
        setBytes(0);
        setError('');
        setReady(false);
        try {
            const blob = await engineApi.downloadInputs(manifest.data.revision, request.signal, setBytes);
            if (request.signal.aborted) return;
            if (!blob.size || !blob.type.includes('application/zip')) throw new Error('Invalid download');
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'validation-engine-inputs.zip';
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.setTimeout(() => URL.revokeObjectURL(url), 60000);
            setReady(true);
        } catch {
            if (!request.signal.aborted) {
                setError(
                    'The images could not be downloaded. Please try again. If this continues, contact an administrator.'
                );
                void manifest.refetch();
            }
        } finally {
            if (controller.current === request) {
                controller.current = undefined;
                setDownloading(false);
            }
        }
    };
    return (
        <Box sx={{ mt: compact ? 0 : 2, minWidth: 0 }}>
            <Stack direction="row" gap={1.5} flexWrap="wrap" alignItems="center">
                <Button
                    variant="outlined"
                    size="small"
                    sx={{
                        textTransform: 'none',
                        bgcolor: compact ? '#edf4fb' : 'background.paper',
                        borderColor: compact ? '#9db7d2' : 'divider',
                        color: compact ? '#183c63' : 'text.primary',
                        fontWeight: compact ? 600 : undefined,
                        '&:hover': compact ? { bgcolor: '#dfebf7', borderColor: '#426b96' } : undefined,
                        px: 1.5,
                        py: 0.75,
                    }}
                    startIcon={<Download size={16} />}
                    disabled={downloading || !manifest.data?.fileCount || manifest.isError}
                    onClick={() => void download()}
                >
                    {downloading ? 'Downloading images…' : 'Download microscopy images'}
                </Button>
                {downloading && (
                    <Button size="small" onClick={() => controller.current?.abort()}>
                        Cancel download
                    </Button>
                )}
                {manifest.data && !manifest.isError && (
                    <Typography variant="caption" color="text.primary">
                        {manifest.data.fileCount} images · {manifest.data.subjectCount} anonymous subjects · ZIP
                    </Typography>
                )}
            </Stack>
            <Typography
                variant="caption"
                sx={{
                    display: compact && !manifest.isLoading && !manifest.isError ? 'none' : 'block',
                    mt: 1,
                    color: 'text.secondary',
                }}
            >
                {manifest.isLoading
                    ? 'Checking available images…'
                    : manifest.isError
                      ? 'Input downloads are not available yet. Contact an administrator for the microscopy images.'
                      : 'Microscopy images only; reference masks stay undisclosed.'}
            </Typography>
            {manifest.isError && (
                <Button
                    size="small"
                    onClick={() => {
                        void manifest.refetch();
                    }}
                >
                    Retry image list
                </Button>
            )}
            {downloading && (
                <Box sx={{ mt: 1.5 }}>
                    <LinearProgress aria-label="Downloading microscopy images" />
                    <Typography variant="caption" role="status" sx={{ display: 'block', mt: 0.5 }}>
                        {bytes
                            ? `${(bytes / 1024 ** 2).toFixed(1)} MB received. Keep this page open until the download finishes.`
                            : 'Preparing anonymous image copies. Keep this page open.'}
                    </Typography>
                </Box>
            )}
            {error && (
                <Alert severity="error" sx={{ mt: 1.5 }}>
                    {error}
                </Alert>
            )}
            {ready && (
                <Typography variant="body2" role="status" sx={{ mt: 1, color: 'text.primary' }}>
                    Your ZIP is ready. Unzip it and read README.txt before preparing your predictions.
                </Typography>
            )}
        </Box>
    );
}
