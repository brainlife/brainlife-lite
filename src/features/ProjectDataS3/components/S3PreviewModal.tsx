import { Modal, Box, Typography, IconButton, Button, Grid } from '@mui/material';
import { Close, ChevronLeft, ChevronRight, Download } from '@mui/icons-material';
import type { S3Item } from '../s3.helpers';
import { getS3Url } from '../s3.helpers';
import type { IProject } from '@/domains/project/Project.model';
import usePreloadAdjacentImages from '../hooks/usePreloadAdjacentImages';
import useS3PreviewNavigation from '../hooks/useS3PreviewNavigation';
import useTiffPreview from '../hooks/useTiffPreview';
import S3PreviewThumbnailItem from './S3PreviewThumbnailItem';
import S3PreviewViewer from './S3PreviewViewer';

interface S3PreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    files: S3Item[];
    initialFileIndex?: number;
    bucketName: string;
    currentPath: string;
    project: IProject | null | undefined;
}

function S3PreviewModal({
    isOpen,
    onClose,
    files,
    initialFileIndex = 0,
    bucketName,
    currentPath,
    project,
}: S3PreviewModalProps) {
    const {
        currentFileIndex,
        iframeLoading,
        iframeError,
        setIframeLoading,
        setIframeError,
        handlePreviousFile,
        handleNextFile,
        handleThumbnailSelect,
    } = useS3PreviewNavigation({ isOpen, files, initialFileIndex, onClose });

    const currentFile = files[currentFileIndex];
    const currentFileUrl = currentFile ? getS3Url(project, bucketName, currentPath, currentFile.name) : '';

    usePreloadAdjacentImages({ isOpen, files, currentFileIndex, bucketName, currentPath, project });
    const tiffPreviewUrl = useTiffPreview({ isOpen, currentFile, currentFileUrl, setIframeLoading, setIframeError });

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
                        <IconButton onClick={handlePreviousFile} disabled={files.length <= 1}>
                            <ChevronLeft />
                        </IconButton>
                        <IconButton onClick={handleNextFile} disabled={files.length <= 1}>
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
                    <S3PreviewViewer
                        currentFile={currentFile}
                        currentFileUrl={currentFileUrl}
                        bucketName={bucketName}
                        currentPath={currentPath}
                        project={project}
                        iframeLoading={iframeLoading}
                        iframeError={iframeError}
                        tiffPreviewUrl={tiffPreviewUrl}
                        onPreviewLoad={() => {
                            setIframeLoading(false);
                            setIframeError(null);
                        }}
                        onPreviewError={(message) => {
                            setIframeLoading(false);
                            setIframeError(message);
                        }}
                        onNeuroglancerError={setIframeError}
                    />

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
                                    <S3PreviewThumbnailItem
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
