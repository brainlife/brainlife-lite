import { useState, useCallback, useEffect, memo } from 'react';
import { Modal, Box, Typography, IconButton, Button, Grid, Paper, Skeleton, Alert } from '@mui/material';
import { Close, ChevronLeft, ChevronRight, Download } from '@mui/icons-material';
import * as UTIF from 'utif';
import { S3Item } from '../ProjectDataS3';
import {
    getFileExtension,
    IMAGE_EXTENSIONS,
    getS3Url,
    getDirectS3UrlForZarrSlice,
    isNeuroimagingItem,
    isZarrSlice,
} from '../helpers/s3.helpers';
import { imageCache } from '@/utils/imageCache';
import UniversalThumbnail from './UniversalThumbnail';
import useInView from '@/hooks/useInView';
import NeuroglancerViewer from './NeuroglancerViewer';
import { IProject } from '@/models/Project.model';

interface S3PreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    files: S3Item[];
    initialFileIndex?: number;
    bucketName: string;
    currentPath: string;
    project: IProject | null | undefined;
}

// Check if file type can be displayed in iframe
const isImageFile = (fileName: string): boolean => {
    const ext = getFileExtension(fileName).toLowerCase();
    return IMAGE_EXTENSIONS.includes(ext);
};

const isTiffFile = (fileName: string): boolean => {
    const ext = getFileExtension(fileName).toLowerCase();
    return ext === 'tif' || ext === 'tiff';
};

export const TIFF_PREVIEW_RANGE_STEPS = [2, 8, 32, 64].map((mb) => mb * 1024 * 1024);
export const TIFF_FALLBACK_FULL_LOAD_LIMIT_BYTES = 50 * 1024 * 1024;

interface TiffIfd {
    width?: number;
    height?: number;
    data?: Uint8Array;
    isLE?: boolean;
    // UTIF exposes the standard ImageWidth/ImageLength tags by their TIFF tag ids.
    t256?: number[];
    t257?: number[];
    t258?: number[];
    t262?: number[];
    t277?: number[];
    t339?: number[];
    [key: string]: unknown;
}

const getTiffDimensions = (ifd: TiffIfd) => ({
    width: Number(ifd.width ?? ifd.t256?.[0] ?? 0),
    height: Number(ifd.height ?? ifd.t257?.[0] ?? 0),
});

export const isBigTiffBuffer = (buffer: ArrayBuffer): boolean => {
    if (buffer.byteLength < 4) return false;
    const bytes = new Uint8Array(buffer, 0, 4);
    const littleEndian = bytes[0] === 0x49 && bytes[1] === 0x49;
    const bigEndian = bytes[0] === 0x4d && bytes[1] === 0x4d;
    if (!littleEndian && !bigEndian) return false;

    const version = littleEndian ? bytes[2] | (bytes[3] << 8) : (bytes[2] << 8) | bytes[3];
    return version === 43;
};

const percentileFromHistogram = (histogram: Uint32Array, sampleCount: number, percentile: number): number => {
    const target = Math.max(0, Math.ceil(sampleCount * percentile) - 1);
    let seen = 0;
    for (let value = 0; value < histogram.length; value += 1) {
        seen += histogram[value];
        if (seen > target) return value;
    }
    return histogram.length - 1;
};

// UTIF's default 16-bit conversion keeps the absolute 0..65535 window. Microscopy
// images often occupy only a small part of that range, which makes valid images black.
const toPreviewRgba = (ifd: TiffIfd, width: number, height: number): Uint8Array => {
    const bitsPerSample = Number(ifd.t258?.[0] ?? 8);
    const samplesPerPixel = Number(ifd.t277?.[0] ?? 1);
    const sampleFormat = Number(ifd.t339?.[0] ?? 1);
    const data = ifd.data;

    if (bitsPerSample !== 16 || samplesPerPixel !== 1 || sampleFormat !== 1 || !data) {
        return UTIF.toRGBA8(ifd as never) as Uint8Array;
    }

    const pixelCount = width * height;
    if (data.byteLength < pixelCount * 2) return UTIF.toRGBA8(ifd as never) as Uint8Array;

    const readValue =
        ifd.isLE === false
            ? (offset: number) => (data[offset] << 8) | data[offset + 1]
            : (offset: number) => data[offset] | (data[offset + 1] << 8);
    const histogram = new Uint32Array(65536);
    const sampleStep = Math.max(1, Math.floor(pixelCount / 1_000_000));
    let sampleCount = 0;

    for (let pixel = 0; pixel < pixelCount; pixel += sampleStep) {
        histogram[readValue(pixel * 2)] += 1;
        sampleCount += 1;
    }

    const low = percentileFromHistogram(histogram, sampleCount, 0.005);
    const high = percentileFromHistogram(histogram, sampleCount, 0.995);
    if (high <= low) return UTIF.toRGBA8(ifd as never) as Uint8Array;

    const rgba = new Uint8Array(pixelCount * 4);
    const scale = 255 / (high - low);
    const invert = Number(ifd.t262?.[0] ?? 1) === 0;
    for (let pixel = 0; pixel < pixelCount; pixel += 1) {
        const sourceValue = readValue(pixel * 2);
        let displayValue = Math.round((sourceValue - low) * scale);
        displayValue = Math.max(0, Math.min(255, displayValue));
        if (invert) displayValue = 255 - displayValue;

        const rgbaOffset = pixel * 4;
        rgba[rgbaOffset] = displayValue;
        rgba[rgbaOffset + 1] = displayValue;
        rgba[rgbaOffset + 2] = displayValue;
        rgba[rgbaOffset + 3] = 255;
    }
    return rgba;
};

export const tryDecodeTiffToPngDataUrl = (buffer: ArrayBuffer): string | null => {
    const ifds = UTIF.decode(buffer) as TiffIfd[];
    if (!ifds.length) return null;

    // Prefer smaller frames first (thumbnails/overviews) to get a quick preview.
    const candidates = [...ifds].sort((a, b) => {
        const aDimensions = getTiffDimensions(a);
        const bDimensions = getTiffDimensions(b);
        const aPixels =
            (aDimensions.width || Number.MAX_SAFE_INTEGER) * (aDimensions.height || Number.MAX_SAFE_INTEGER);
        const bPixels =
            (bDimensions.width || Number.MAX_SAFE_INTEGER) * (bDimensions.height || Number.MAX_SAFE_INTEGER);
        return aPixels - bPixels;
    });

    for (const ifd of candidates.slice(0, 16)) {
        try {
            UTIF.decodeImage(buffer, ifd as never);
            const { width, height } = getTiffDimensions(ifd);
            const rgba = toPreviewRgba(ifd, width, height);

            if (!width || !height || rgba.length !== width * height * 4) continue;

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) return null;

            const imageData = new ImageData(new Uint8ClampedArray(rgba), width, height);
            ctx.putImageData(imageData, 0, 0);
            return canvas.toDataURL('image/png');
        } catch {
            // Try the next IFD candidate.
        }
    }

    return null;
};

const isNeuroimagingFile = (item: S3Item, currentPath: string): boolean => {
    return isNeuroimagingItem(item.name, item.type, currentPath);
};

// Memoized thumbnail item component to prevent unnecessary re-renders
interface ThumbnailItemProps {
    file: S3Item;
    index: number;
    currentFileIndex: number;
    bucketName: string;
    currentPath: string;
    onSelect: (index: number) => void;
    project: IProject | null | undefined;
}

const ThumbnailItem = memo(
    ({ file, index, currentFileIndex, bucketName, currentPath, onSelect, project }: ThumbnailItemProps) => {
        const { ref, isInView } = useInView({
            threshold: 0.1,
            rootMargin: '100px',
            triggerOnce: true,
        });

        return (
            <Grid size={6}>
                <div ref={ref}>
                    <Paper
                        sx={{
                            p: 1,
                            cursor: 'pointer',
                            border: currentFileIndex === index ? 2 : 1,
                            borderColor: currentFileIndex === index ? 'primary.main' : 'divider',
                            '&:hover': { borderColor: 'primary.main' },
                        }}
                        onClick={() => onSelect(index)}
                    >
                        <Box sx={{ mb: 1 }}>
                            {isInView && (
                                <UniversalThumbnail
                                    src={
                                        isZarrSlice(file.name, currentPath)
                                            ? getDirectS3UrlForZarrSlice(project, bucketName, currentPath, file.name)
                                            : getS3Url(project, bucketName, currentPath, file.name)
                                    }
                                    alt={file.name}
                                    fileName={file.name}
                                    isVisible={isInView}
                                    width="100%"
                                    height={60}
                                    currentPath={currentPath}
                                    itemType={file.type}
                                />
                            )}
                        </Box>
                        <Typography
                            variant="caption"
                            sx={{
                                display: 'block',
                                textAlign: 'center',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                            }}
                            title={file.name}
                        >
                            {file.name}
                        </Typography>
                    </Paper>
                </div>
            </Grid>
        );
    }
);

ThumbnailItem.displayName = 'ThumbnailItem';

function S3PreviewModal({
    isOpen,
    onClose,
    files,
    initialFileIndex = 0,
    bucketName,
    currentPath,
    project,
}: S3PreviewModalProps) {
    const [currentFileIndex, setCurrentFileIndex] = useState(initialFileIndex);
    const [iframeLoading, setIframeLoading] = useState(true);
    const [iframeError, setIframeError] = useState<string | null>(null);
    const [tiffPreviewUrl, setTiffPreviewUrl] = useState<string | null>(null);

    // Reset when modal opens/closes or files change
    useEffect(() => {
        if (isOpen) {
            setCurrentFileIndex(initialFileIndex);
            setIframeLoading(true);
            setIframeError(null);
        }
    }, [isOpen, initialFileIndex, files]);

    const currentFile = files[currentFileIndex];
    const currentFileUrl = currentFile ? getS3Url(project, bucketName, currentPath, currentFile.name) : '';

    // Preload adjacent images for better performance
    useEffect(() => {
        if (!isOpen || files.length <= 1) return;

        const preloadImages = async () => {
            const imagesToPreload: string[] = [];

            // Preload next and previous images
            const nextIndex = currentFileIndex < files.length - 1 ? currentFileIndex + 1 : 0;
            const prevIndex = currentFileIndex > 0 ? currentFileIndex - 1 : files.length - 1;

            [nextIndex, prevIndex].forEach((index) => {
                const file = files[index];
                if (file && isImageFile(file.name)) {
                    imagesToPreload.push(getS3Url(project, bucketName, currentPath, file.name));
                }
            });

            // Preload images without blocking UI
            imagesToPreload.forEach((url) => {
                if (url) {
                    imageCache.preloadImage(url).catch(() => {
                        // Silently handle preload failures
                    });
                }
            });
        };

        preloadImages();
    }, [currentFileIndex, files, isOpen, bucketName, currentPath, project]);

    // Navigation functions
    const goToPrevious = useCallback(() => {
        setCurrentFileIndex((prev) => (prev > 0 ? prev - 1 : files.length - 1));
        setIframeLoading(true);
        setIframeError(null);
    }, [files.length]);

    const goToNext = useCallback(() => {
        setCurrentFileIndex((prev) => (prev < files.length - 1 ? prev + 1 : 0));
        setIframeLoading(true);
        setIframeError(null);
    }, [files.length]);

    // Memoized thumbnail selection handler
    const handleThumbnailSelect = useCallback((index: number) => {
        setCurrentFileIndex(index);
        setIframeLoading(true);
        setIframeError(null);
    }, []);

    // Handle keyboard navigation
    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            if (!isOpen) return;

            if (e.key === 'ArrowLeft') {
                goToPrevious();
            } else if (e.key === 'ArrowRight') {
                goToNext();
            } else if (e.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [isOpen, goToPrevious, goToNext, onClose]);

    // TIFF images are not consistently supported by <img> across browsers.
    // Use progressive byte-range reads to avoid downloading huge files just for preview.
    useEffect(() => {
        let cancelled = false;

        if (!isOpen || !currentFile || !isImageFile(currentFile.name) || !isTiffFile(currentFile.name)) {
            setTiffPreviewUrl(null);
            return;
        }

        const loadTiffPreview = async () => {
            try {
                setIframeLoading(true);
                setIframeError(null);
                setTiffPreviewUrl(null);

                if (!currentFileUrl) {
                    throw new Error('Could not generate a URL for this TIFF file.');
                }

                const headResponse = await fetch(currentFileUrl, { method: 'HEAD' });
                const headerSize = Number(headResponse.headers.get('content-length') ?? 0);
                const fileSize = headerSize || currentFile.size || 0;
                const supportsRanges = /bytes/i.test(headResponse.headers.get('accept-ranges') ?? '');

                if (!supportsRanges && fileSize > TIFF_FALLBACK_FULL_LOAD_LIMIT_BYTES) {
                    throw new Error('TIFF is very large and byte-range preview is unavailable. Please use Download.');
                }

                let previewDataUrl: string | null = null;

                if (supportsRanges) {
                    for (const rangeSize of TIFF_PREVIEW_RANGE_STEPS) {
                        const endByte = fileSize ? Math.min(fileSize, rangeSize) - 1 : rangeSize - 1;
                        if (endByte < 0) continue;

                        const partialResponse = await fetch(currentFileUrl, {
                            headers: { Range: `bytes=0-${endByte}` },
                        });

                        if (!partialResponse.ok) {
                            throw new Error(`Failed to fetch TIFF preview bytes (${partialResponse.status}).`);
                        }

                        const partialBuffer = await partialResponse.arrayBuffer();

                        // UTIF does not support BigTIFF. More importantly, a non-pyramidal
                        // gigabyte-scale BigTIFF cannot be rendered safely into one browser canvas.
                        if (isBigTiffBuffer(partialBuffer)) {
                            throw new Error(
                                'This is a large BigTIFF without a browser-safe overview. Use a smaller preview TIFF or convert it to pyramidal OME-Zarr.'
                            );
                        }

                        previewDataUrl = tryDecodeTiffToPngDataUrl(partialBuffer);
                        if (previewDataUrl) break;

                        // No need to keep requesting if we've already fetched the full file size.
                        if (fileSize && partialBuffer.byteLength >= fileSize) break;
                    }
                }

                // Fallback for small files or storage endpoints without range support.
                if (!previewDataUrl && fileSize > 0 && fileSize <= TIFF_FALLBACK_FULL_LOAD_LIMIT_BYTES) {
                    const response = await fetch(currentFileUrl);
                    if (!response.ok) {
                        throw new Error(`Failed to fetch TIFF file (${response.status}).`);
                    }
                    const buffer = await response.arrayBuffer();
                    previewDataUrl = tryDecodeTiffToPngDataUrl(buffer);
                }

                if (!previewDataUrl) {
                    throw new Error('Could not decode a quick TIFF preview. Try downloading the file.');
                }

                if (!cancelled) {
                    setTiffPreviewUrl(previewDataUrl);
                    setIframeLoading(false);
                    setIframeError(null);
                }
            } catch (err) {
                if (!cancelled) {
                    setIframeLoading(false);
                    setIframeError(
                        `Failed to decode TIFF preview: ${err instanceof Error ? err.message : 'unknown error'}`
                    );
                }
            }
        };

        loadTiffPreview();

        return () => {
            cancelled = true;
        };
    }, [isOpen, currentFile, currentFileUrl]);

    // Generate iframe content for different file types
    const generateIframeContent = (file: S3Item) => {
        const fileUrl = getS3Url(project, bucketName, currentPath, file.name);

        // If URL generation failed, show error
        if (!fileUrl) {
            return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Error</title>
    <style>
        body {
            margin: 0;
            padding: 40px;
            background: #f5f5f5;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            text-align: center;
            color: #d32f2f;
        }
    </style>
</head>
<body>
    <div>
        <h3>Error Loading File</h3>
        <p>Could not generate valid URL for file: ${file.name}</p>
    </div>
</body>
</html>`;
        }

        const escapedFileName = file.name.replace(/'/g, "\\'").replace(/"/g, '\\"');

        if (isImageFile(file.name)) {
            return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Image Viewer</title>
    <style>
        body {
            margin: 0;
            padding: 20px;
            background: #f5f5f5;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .container {
            max-width: 100%;
            max-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        img {
            max-width: 100%;
            max-height: 90vh;
            object-fit: contain;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }
        .error {
            text-align: center;
            color: #666;
            padding: 40px;
        }
    </style>
</head>
<body>
    <div class="container">
        <img src="${fileUrl}" alt="${escapedFileName}" 
             onerror="this.parentElement.innerHTML='&lt;div class=&quot;error&quot;&gt;Failed to load image&lt;/div&gt;'" />
    </div>
</body>
</html>`;
        } else {
            // For non-image files, show unsupported message
            return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Unsupported File</title>
    <style>
        body {
            margin: 0;
            padding: 40px;
            background: #f5f5f5;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            text-align: center;
            color: #666;
        }
    </style>
</head>
<body>
    <div>
        <h3>File Preview Not Available</h3>
        <p>Preview not supported for .${getFileExtension(file.name)} files</p>
        <p><strong>${escapedFileName}</strong></p>
    </div>
</body>
</html>`;
        }
    };

    if (!currentFile) return null;

    return (
        <Modal
            open={isOpen}
            onClose={onClose}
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
                {/* Header */}
                <Box
                    sx={{
                        p: 2,
                        borderBottom: 1,
                        borderColor: 'divider',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <IconButton onClick={goToPrevious} disabled={files.length <= 1}>
                            <ChevronLeft />
                        </IconButton>
                        <IconButton onClick={goToNext} disabled={files.length <= 1}>
                            <ChevronRight />
                        </IconButton>
                        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                            {currentFile.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {currentFileIndex + 1} of {files.length}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Button
                            startIcon={<Download />}
                            size="small"
                            onClick={() => {
                                const url = getS3Url(project, bucketName, currentPath, currentFile.name);
                                window.open(url, '_blank');
                            }}
                        >
                            Download
                        </Button>
                        <IconButton onClick={onClose}>
                            <Close />
                        </IconButton>
                    </Box>
                </Box>

                {/* Main content area */}
                <Box sx={{ display: 'flex', flexGrow: 1, overflow: 'hidden' }}>
                    {/* Main viewer */}
                    <Box
                        sx={{
                            flexGrow: 1,
                            position: 'relative',
                            overflow: 'hidden',
                            ...(isNeuroimagingFile(currentFile, currentPath) && {
                                // For Neuroglancer files, ensure proper containment
                                minWidth: 0,
                                width: '100%',
                                height: '100%',
                            }),
                        }}
                    >
                        {isNeuroimagingFile(currentFile, currentPath) ? (
                            // Use NeuroglancerViewer for NIfTI and Zarr files
                            <NeuroglancerViewer
                                fileUrl={
                                    isZarrSlice(currentFile.name, currentPath)
                                        ? getDirectS3UrlForZarrSlice(project, bucketName, currentPath, currentFile.name)
                                        : getS3Url(project, bucketName, currentPath, currentFile.name)
                                }
                                fileName={currentFile.name}
                                project={project}
                                bucketName={bucketName}
                                currentPath={currentPath}
                                onError={(error) => {
                                    console.error('Neuroglancer viewer error:', error);
                                    setIframeError(`Failed to load ${currentFile.name}: ${error}`);
                                }}
                            />
                        ) : isImageFile(currentFile.name) ? (
                            // Use direct image rendering for common images and custom decode for TIFF
                            <>
                                {iframeLoading && (
                                    <Box
                                        sx={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            right: 0,
                                            bottom: 0,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            bgcolor: 'background.default',
                                            zIndex: 1,
                                        }}
                                    >
                                        <Skeleton variant="rectangular" width="80%" height="60%" />
                                    </Box>
                                )}
                                {iframeError && (
                                    <Box
                                        sx={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            right: 0,
                                            bottom: 0,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            bgcolor: 'background.default',
                                            zIndex: 1,
                                        }}
                                    >
                                        <Alert severity="error">{iframeError}</Alert>
                                    </Box>
                                )}
                                {isTiffFile(currentFile.name) ? (
                                    tiffPreviewUrl && (
                                        <Box
                                            sx={{
                                                width: '100%',
                                                height: '100%',
                                                boxSizing: 'border-box',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                p: 2,
                                                bgcolor: 'grey.100',
                                            }}
                                        >
                                            <Box
                                                component="img"
                                                src={tiffPreviewUrl}
                                                alt={currentFile.name}
                                                sx={{
                                                    maxWidth: '100%',
                                                    maxHeight: '100%',
                                                    width: 'auto',
                                                    height: 'auto',
                                                    display: 'block',
                                                    objectFit: 'contain',
                                                    borderRadius: 1,
                                                    boxShadow: 2,
                                                }}
                                            />
                                        </Box>
                                    )
                                ) : (
                                    <Box
                                        component="img"
                                        src={currentFileUrl}
                                        alt={currentFile.name}
                                        sx={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'contain',
                                            p: 2,
                                            bgcolor: 'grey.100',
                                            display: iframeLoading ? 'none' : 'block',
                                        }}
                                        onLoad={() => {
                                            setIframeLoading(false);
                                            setIframeError(null);
                                        }}
                                        onError={() => {
                                            setIframeLoading(false);
                                            setIframeError('Failed to load image preview');
                                        }}
                                    />
                                )}
                            </>
                        ) : (
                            // Use iframe for non-image file types
                            <>
                                {iframeLoading && (
                                    <Box
                                        sx={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            right: 0,
                                            bottom: 0,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            bgcolor: 'background.default',
                                            zIndex: 1,
                                        }}
                                    >
                                        <Skeleton variant="rectangular" width="80%" height="60%" />
                                    </Box>
                                )}
                                {iframeError && (
                                    <Box
                                        sx={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            right: 0,
                                            bottom: 0,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            bgcolor: 'background.default',
                                            zIndex: 1,
                                        }}
                                    >
                                        <Alert severity="error">{iframeError}</Alert>
                                    </Box>
                                )}
                                <iframe
                                    srcDoc={generateIframeContent(currentFile)}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        border: 'none',
                                        display: iframeLoading ? 'none' : 'block',
                                    }}
                                    onLoad={() => {
                                        setIframeLoading(false);
                                        setIframeError(null);
                                    }}
                                    onError={() => {
                                        setIframeLoading(false);
                                        setIframeError('Failed to load file preview');
                                    }}
                                />
                            </>
                        )}
                    </Box>

                    {/* Thumbnail sidebar */}
                    {files.length > 1 && (
                        <Box
                            sx={{
                                width: 200,
                                borderLeft: 1,
                                borderColor: 'divider',
                                overflow: 'auto',
                                p: 1,
                            }}
                        >
                            <Typography variant="subtitle2" sx={{ mb: 2, px: 1 }}>
                                Files ({files.length})
                            </Typography>
                            <Grid container spacing={1}>
                                {files.map((file, index) => (
                                    <ThumbnailItem
                                        key={file.path}
                                        file={file}
                                        index={index}
                                        currentFileIndex={currentFileIndex}
                                        bucketName={bucketName}
                                        currentPath={currentPath}
                                        onSelect={handleThumbnailSelect}
                                        project={project}
                                    />
                                ))}
                            </Grid>
                        </Box>
                    )}
                </Box>
            </Box>
        </Modal>
    );
}

export default S3PreviewModal;
