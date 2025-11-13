import { memo } from 'react';
import { getFileExtension, IMAGE_EXTENSIONS, isZarrSlice } from '../helpers/s3.helpers';
import LazyThumbnail from './LazyThumbnail';
import ZarrThumbnail from './ZarrThumbnail';
import { Box, Typography } from '@mui/material';

interface UniversalThumbnailProps {
    src: string;
    alt: string;
    fileName: string;
    isVisible: boolean;
    width?: number | string;
    height?: number | string;
    currentPath?: string;
    itemType: 'file' | 'folder';
    onLoad?: () => void;
    onError?: () => void;
}

const UniversalThumbnail = memo(
    ({
        src,
        alt,
        fileName,
        isVisible,
        width = '100%',
        height = 60,
        currentPath = '',
        itemType,
        onLoad,
        onError,
    }: UniversalThumbnailProps) => {
        // Check file type and render appropriate thumbnail
        const isImage = itemType === 'file' && IMAGE_EXTENSIONS.includes(getFileExtension(fileName).toLowerCase());
        const isZarrSliceFolder = itemType === 'folder' && isZarrSlice(fileName, currentPath);

        if (isImage) {
            return (
                <LazyThumbnail
                    src={src}
                    alt={alt}
                    fileName={fileName}
                    isVisible={isVisible}
                    width={width}
                    height={height}
                    onLoad={onLoad}
                    onError={onError}
                />
            );
        }

        if (isZarrSliceFolder) {
            return (
                <ZarrThumbnail
                    src={src}
                    fileName={fileName}
                    isVisible={isVisible}
                    width={width}
                    height={height}
                    onLoad={onLoad}
                    onError={onError}
                />
            );
        }

        // For other file types, show file extension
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
                    {itemType === 'folder' ? 'DIR' : getFileExtension(fileName).toUpperCase()}
                </Typography>
            </Box>
        );
    }
);

UniversalThumbnail.displayName = 'UniversalThumbnail';

export default UniversalThumbnail;
