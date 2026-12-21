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
        const [imageState, setImageState] = useState<'idle' | 'loading' | 'loaded' | 'error'>('idle');
        const [imageSrc, setImageSrc] = useState<string>('');
        const imgRef = useRef<HTMLImageElement>(null);

        // Check if it's an image file
        const isImage = IMAGE_EXTENSIONS.includes(getFileExtension(fileName).toLowerCase());

        useEffect(() => {
            if (!isVisible || !isImage || !src) return;

            // Check if image is already cached
            if (imageCache.isCached(src)) {
                const cachedImg = imageCache.getCached(src);
                if (cachedImg) {
                    // eslint-disable-next-line react-you-might-not-need-an-effect/no-derived-state -- reads the shared image cache, the same outside store the async load below fills
                    setImageSrc(cachedImg.src);
                    setImageState('loaded');
                    onLoad?.();
                    return;
                }
            }

            // Start loading if not cached
            setImageState('loading');

            imageCache
                .preloadImage(src)
                .then((img) => {
                    setImageSrc(img.src);
                    setImageState('loaded');
                    onLoad?.();
                })
                .catch((error) => {
                    console.error('Failed to load thumbnail:', { src, fileName, error: error.message });
                    setImageState('error');
                    onError?.();
                });
        }, [isVisible, src, isImage, fileName, onLoad, onError]);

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
                    src={imageSrc}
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
