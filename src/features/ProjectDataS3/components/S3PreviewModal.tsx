import { useState, useCallback, useEffect, memo } from 'react';
import { Modal, Box, Typography, IconButton, Button, Grid, Paper, Skeleton, Alert } from '@mui/material';
import { Close, ChevronLeft, ChevronRight, Download } from '@mui/icons-material';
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

    // Reset when modal opens/closes or files change
    useEffect(() => {
        if (isOpen) {
            setCurrentFileIndex(initialFileIndex);
            setIframeLoading(true);
            setIframeError(null);
        }
    }, [isOpen, initialFileIndex, files]);

    const currentFile = files[currentFileIndex];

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
                        ) : (
                            // Use iframe for all other file types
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
