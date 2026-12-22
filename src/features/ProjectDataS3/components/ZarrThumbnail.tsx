import { useState, useEffect, memo } from 'react';
import { Box, Typography, Skeleton } from '@mui/material';
import { generateZarrNeuroglancerUrl } from '@/lib/neuroglancer.utils';
import { readRemoteFileInfo } from '@/lib/remoteFile';

interface ZarrThumbnailProps {
    src: string;
    fileName: string;
    isVisible: boolean;
    width?: number | string;
    height?: number | string;
    onLoad?: () => void;
    onError?: () => void;
}

const ZarrThumbnail = memo(
    ({ src, fileName, isVisible, width = '100%', height = 60, onLoad, onError }: ZarrThumbnailProps) => {
        const [thumbnailState, setThumbnailState] = useState<'idle' | 'loading' | 'loaded' | 'error'>('idle');
        const [thumbnailSrc, setThumbnailSrc] = useState<string>('');

        useEffect(() => {
            if (!isVisible || !src) return;

            setThumbnailState('loading');

            try {
                // Generate Neuroglancer URL for this Zarr slice
                const neuroglancerUrl = generateZarrNeuroglancerUrl(src, {
                    layout: 'xy',
                    projectionScale: 512,
                });

                if (!neuroglancerUrl) {
                    throw new Error('Failed to generate Neuroglancer URL');
                }

                // Use screenshot API to generate thumbnail
                // This is a conceptual approach - we'd need to implement actual screenshot capture
                generateZarrThumbnail(neuroglancerUrl, src)
                    .then((thumbnailUrl) => {
                        setThumbnailSrc(thumbnailUrl);
                        setThumbnailState('loaded');
                        onLoad?.();
                    })
                    .catch((error: Error) => {
                        console.error('Failed to generate Zarr thumbnail:', { src, fileName, error: error.message });
                        setThumbnailState('error');
                        onError?.();
                    });
            } catch (error) {
                console.error('Failed to create Zarr thumbnail:', { src, fileName, error });
                setThumbnailState('error');
                onError?.();
            }
        }, [isVisible, src, fileName, onLoad, onError]);

        if (thumbnailState === 'loading' || thumbnailState === 'idle') {
            return (
                <Box
                    sx={{
                        width,
                        height,
                        bgcolor: 'grey.100',
                        borderRadius: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Skeleton
                        variant="rectangular"
                        width="80%"
                        height="80%"
                        sx={{ borderRadius: 1 }}
                        animation="wave"
                    />
                </Box>
            );
        }

        if (thumbnailState === 'error') {
            return (
                <Box
                    sx={{
                        width,
                        height,
                        bgcolor: 'primary.light',
                        borderRadius: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexDirection: 'column',
                        gap: 0.5,
                    }}
                >
                    <Typography variant="caption" sx={{ fontSize: '8px', fontWeight: 'bold' }}>
                        ZARR
                    </Typography>
                    <Typography variant="caption" sx={{ fontSize: '6px' }}>
                        {fileName.split('_')[1] || 'Slice'}
                    </Typography>
                </Box>
            );
        }

        return (
            <Box
                sx={{
                    width,
                    height,
                    borderRadius: 1,
                    overflow: 'hidden',
                    bgcolor: 'grey.100',
                }}
            >
                <img
                    src={thumbnailSrc}
                    alt={`Zarr thumbnail: ${fileName}`}
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                    }}
                    loading="lazy"
                    decoding="async"
                />
            </Box>
        );
    }
);

ZarrThumbnail.displayName = 'ZarrThumbnail';

export default ZarrThumbnail;

/**
 * Generate thumbnail from Zarr data using various methods
 * This is a placeholder implementation - actual implementation would depend on available APIs
 */
async function generateZarrThumbnail(_neuroglancerUrl: string, zarrSrc: string): Promise<string> {
    // Option 1: Use a headless browser service to capture Neuroglancer screenshot
    // This would require a backend service (future feature/implementation)

    // Option 2: Check if there's a preview image already stored in S3 (future feature? Perhaps a combo of Options 1 and 2)
    const previewImageUrl = zarrSrc.replace(/\/$/, '') + '/preview.png';

    try {
        const { ok } = await readRemoteFileInfo(previewImageUrl);
        if (ok) {
            return previewImageUrl;
        }
    } catch {
        // No preview image for this slice; fall through to the next option.
    }

    // Option 3: Use Neuroglancer embed approach (if available)
    // This would require additional Neuroglancer integration

    // Option 4: Generate a placeholder with slice information (fallback)
    return generatePlaceholderThumbnail(zarrSrc);
}

/**
 * Generate a data URL for a placeholder thumbnail with slice info
 */
function generatePlaceholderThumbnail(zarrSrc: string): Promise<string> {
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
            throw new Error('Canvas context not available');
        }

        canvas.width = 120;
        canvas.height = 60;

        // Create gradient background
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, '#1976d2');
        gradient.addColorStop(1, '#42a5f5');

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Add text
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';

        // Extract slice number or position number to determine data type
        const sliceMatch = zarrSrc.match(/Slice_(\d+)/i);
        const posMatch = zarrSrc.match(/Pos(\d+)/i);

        if (sliceMatch) {
            ctx.fillText('PS-OCT', canvas.width / 2, 20);
            ctx.font = '10px Arial';
            ctx.fillText(`Slice ${sliceMatch[1]}`, canvas.width / 2, 35);
        } else if (posMatch) {
            ctx.fillText('TRACT', canvas.width / 2, 20);
            ctx.font = '10px Arial';
            ctx.fillText(`Pos ${posMatch[1]}`, canvas.width / 2, 35);
        } else {
            ctx.fillText('ZARR', canvas.width / 2, 25);
        }

        resolve(canvas.toDataURL('image/png'));
    });
}
