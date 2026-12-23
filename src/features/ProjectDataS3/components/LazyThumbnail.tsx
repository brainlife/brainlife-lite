import { useState, useEffect, useRef, memo } from 'react';
import { Box, Typography, Skeleton } from '@mui/material';
import { imageCache } from '@/lib/imageCache';
import { getFileExtension, IMAGE_EXTENSIONS } from '../s3.helpers';

interface LazyThumbnailProps {
    src: string;
    alt: string;
    fileName: string;
    isVisible: boolean;
    width?: number | string;
    height?: number | string;
    onLoad?: () => void;
    onError?: () => void;
}

const LazyThumbnail = memo(
    ({ src, alt, fileName, isVisible, width = '100%', height = 60, onLoad, onError }: LazyThumbnailProps) => {
        const [loadResult, setLoadResult] = useState<{ src: string; status: 'loaded' | 'error' } | null>(null);
        const imgRef = useRef<HTMLImageElement>(null);

        const isImage = IMAGE_EXTENSIONS.includes(getFileExtension(fileName).toLowerCase());
        const wantsImage = isVisible && isImage && !!src;
        let imageState: 'idle' | 'loading' | 'loaded' | 'error' = wantsImage ? 'loading' : 'idle';
        if (wantsImage && imageCache.isCached(src)) imageState = 'loaded';
        else if (loadResult?.src === src) imageState = loadResult.status;

        useEffect(() => {
            if (!wantsImage) return;
            if (imageCache.isCached(src)) {
                onLoad?.();
                return;
            }

            let cancelled = false;
            imageCache
                .preloadImage(src)
                .then(() => {
                    if (cancelled) return;
                    setLoadResult({ src, status: 'loaded' });
                    onLoad?.();
                })
                .catch((error: Error) => {
                    if (cancelled) return;
                    console.error('Failed to load thumbnail:', { src, fileName, error: error.message });
                    setLoadResult({ src, status: 'error' });
                    onError?.();
                });
            return () => {
                cancelled = true;
            };
        }, [wantsImage, src, fileName, onLoad, onError]);

        if (!isImage) {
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
                    <Typography variant="caption" color="text.secondary">
                        {getFileExtension(fileName).toUpperCase()}
                    </Typography>
                </Box>
            );
        }

        if (imageState === 'loading' || imageState === 'idle') {
            return (
                <Skeleton
                    variant="rectangular"
                    width={width}
                    height={height}
                    sx={{ borderRadius: 1 }}
                    animation="wave"
                />
            );
        }

        if (imageState === 'error') {
            return (
                <Box
                    sx={{
                        width,
                        height,
                        bgcolor: 'error.light',
                        borderRadius: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'error.contrastText',
                    }}
                >
                    <Typography variant="caption" sx={{ fontSize: '10px' }}>
                        Error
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
                    ref={imgRef}
                    src={src}
                    alt={alt}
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

LazyThumbnail.displayName = 'LazyThumbnail';

export default LazyThumbnail;
