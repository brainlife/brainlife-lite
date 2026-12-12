import { Alert, Box, CircularProgress } from '@mui/material';
import { useEffect, useState } from 'react';
import {
    isBigTiffBuffer,
    TIFF_FALLBACK_FULL_LOAD_LIMIT_BYTES,
    TIFF_PREVIEW_RANGE_STEPS,
    tryDecodeTiffToPngDataUrl,
} from './TiffImageViewer.helpers';

interface Props {
    fileUrl: string;
    fileName: string;
    fileSize?: number;
}

export default function TiffImageViewer({ fileUrl, fileName, fileSize: knownFileSize = 0 }: Props) {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            setPreviewUrl(null);
            setError(null);
            try {
                const head = await fetch(fileUrl, { method: 'HEAD' });
                if (!head.ok) throw new Error(`Could not access TIFF (${head.status}).`);
                const fileSize = Number(head.headers.get('content-length') || 0) || knownFileSize;
                const supportsRanges = /bytes/i.test(head.headers.get('accept-ranges') || '');
                if (!supportsRanges && fileSize > TIFF_FALLBACK_FULL_LOAD_LIMIT_BYTES) {
                    throw new Error('This TIFF is too large for a browser preview and does not support byte ranges.');
                }

                let result: string | null = null;
                if (supportsRanges) {
                    for (const rangeSize of TIFF_PREVIEW_RANGE_STEPS) {
                        const end = fileSize ? Math.min(fileSize, rangeSize) - 1 : rangeSize - 1;
                        if (end < 0) continue;
                        const response = await fetch(fileUrl, { headers: { Range: `bytes=0-${end}` } });
                        if (!response.ok) throw new Error(`Could not read TIFF preview (${response.status}).`);
                        const buffer = await response.arrayBuffer();
                        if (isBigTiffBuffer(buffer)) {
                            throw new Error(
                                'This BigTIFF needs a pyramidal preview before it can be viewed efficiently in a browser.'
                            );
                        }
                        result = tryDecodeTiffToPngDataUrl(buffer);
                        if (result || (fileSize && buffer.byteLength >= fileSize)) break;
                    }
                }

                if (!result && fileSize > 0 && fileSize <= TIFF_FALLBACK_FULL_LOAD_LIMIT_BYTES) {
                    const response = await fetch(fileUrl);
                    if (!response.ok) throw new Error(`Could not read TIFF (${response.status}).`);
                    result = tryDecodeTiffToPngDataUrl(await response.arrayBuffer());
                }
                if (!result) throw new Error('No browser-safe TIFF preview is available.');
                if (!cancelled) setPreviewUrl(result);
            } catch (reason) {
                if (!cancelled) setError(reason instanceof Error ? reason.message : 'Could not preview TIFF.');
            }
        };

        void load();
        return () => {
            cancelled = true;
        };
    }, [fileName, fileUrl, knownFileSize]);

    if (error) {
        return (
            <Box sx={{ height: '100%', display: 'grid', placeItems: 'center', p: 2, boxSizing: 'border-box' }}>
                <Alert severity="warning">{error}</Alert>
            </Box>
        );
    }

    if (!previewUrl) {
        return (
            <Box sx={{ height: '100%', display: 'grid', placeItems: 'center' }}>
                <CircularProgress size={28} />
            </Box>
        );
    }

    return (
        <Box
            sx={{
                width: '100%',
                height: '100%',
                p: 2,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'grey.100',
            }}
        >
            <Box
                component="img"
                src={previewUrl}
                alt={fileName}
                sx={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', display: 'block' }}
            />
        </Box>
    );
}
