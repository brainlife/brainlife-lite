import { Alert, Box, Skeleton } from '@mui/material';
import NeuroglancerViewer from '@/domains/project/NeuroglancerViewer';
import type { IProject } from '@/domains/project/Project.model';
import { getDirectS3UrlForZarrSlice, getS3Url, isNeuroimagingItem, isZarrSlice, type S3Item } from '../s3.helpers';
import { generateIframeContent, isImageFile, isTiffFile } from './S3PreviewModal.helpers';

interface S3PreviewViewerProps {
    currentFile: S3Item;
    currentFileUrl: string;
    bucketName: string;
    currentPath: string;
    project: IProject | null | undefined;
    iframeLoading: boolean;
    iframeError: string | null;
    tiffPreviewUrl: string | null;
    onPreviewLoad: () => void;
    onPreviewError: (message: string) => void;
    onNeuroglancerError: (message: string) => void;
}

const overlaySx = {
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
} as const;

/** Previews a file with the browser's own rendering: an image, or an iframe for anything else. */
function S3BrowserPreview({
    currentFile,
    currentFileUrl,
    bucketName,
    currentPath,
    project,
    iframeLoading,
    iframeError,
    tiffPreviewUrl,
    onPreviewLoad,
    onPreviewError,
}: Omit<S3PreviewViewerProps, 'onNeuroglancerError'>) {
    const statusOverlays = (
        <>
            {iframeLoading && (
                <Box sx={overlaySx}>
                    <Skeleton variant="rectangular" width="80%" height="60%" />
                </Box>
            )}
            {iframeError && (
                <Box sx={overlaySx}>
                    <Alert severity="error">{iframeError}</Alert>
                </Box>
            )}
        </>
    );

    if (isImageFile(currentFile.name)) {
        return (
            <>
                {statusOverlays}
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
                        onLoad={onPreviewLoad}
                        onError={() => onPreviewError('Failed to load image preview')}
                    />
                )}
            </>
        );
    }

    return (
        <>
            {statusOverlays}
            <iframe
                srcDoc={generateIframeContent(
                    currentFile,
                    getS3Url(project, bucketName, currentPath, currentFile.name)
                )}
                style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    display: iframeLoading ? 'none' : 'block',
                }}
                onLoad={onPreviewLoad}
                onError={() => onPreviewError('Failed to load file preview')}
            />
        </>
    );
}

function S3PreviewViewer({
    currentFile,
    currentFileUrl,
    bucketName,
    currentPath,
    project,
    iframeLoading,
    iframeError,
    tiffPreviewUrl,
    onPreviewLoad,
    onPreviewError,
    onNeuroglancerError,
}: S3PreviewViewerProps) {
    const isNeuroimagingFile = isNeuroimagingItem(currentFile.name, currentFile.type, currentPath);

    return (
        <Box
            sx={{
                flexGrow: 1,
                position: 'relative',
                overflow: 'hidden',
                ...(isNeuroimagingFile && {
                    // For Neuroglancer files, ensure proper containment
                    minWidth: 0,
                    width: '100%',
                    height: '100%',
                }),
            }}
        >
            {isNeuroimagingFile ? (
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
                        onNeuroglancerError(`Failed to load ${currentFile.name}: ${error}`);
                    }}
                />
            ) : (
                <S3BrowserPreview
                    currentFile={currentFile}
                    currentFileUrl={currentFileUrl}
                    bucketName={bucketName}
                    currentPath={currentPath}
                    project={project}
                    iframeLoading={iframeLoading}
                    iframeError={iframeError}
                    tiffPreviewUrl={tiffPreviewUrl}
                    onPreviewLoad={onPreviewLoad}
                    onPreviewError={onPreviewError}
                />
            )}
        </Box>
    );
}

export default S3PreviewViewer;
