import { IDataset } from '@/domains/dataset/Dataset.model';
import { IDatatypeVisualizerOption } from '@/domains/datatype/Datatype.model';
import { Box, Skeleton } from '@mui/material';
import { ImageOff } from 'lucide-react';
import { memo, useState } from 'react';
import { getDatasetLabel, getDatasetThumbnail } from './DatasetViewerSidebar.helpers';

const DatasetViewerSidebarThumbnail = memo(function DatasetViewerSidebarThumbnail({
    dataset,
    activeViewerOption,
    compact = false,
}: {
    dataset: IDataset;
    activeViewerOption: IDatatypeVisualizerOption | null;
    compact?: boolean;
}) {
    const thumbSize = compact ? 44 : 56;
    const thumbnail = getDatasetThumbnail(dataset, activeViewerOption);
    const [isLoading, setIsLoading] = useState(Boolean(thumbnail));
    const [hasError, setHasError] = useState(false);

    if (!thumbnail || hasError) {
        return (
            <Box
                sx={{
                    width: thumbSize,
                    height: thumbSize,
                    borderRadius: 1,
                    bgcolor: 'action.hover',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                }}
                aria-hidden
            >
                <ImageOff size={20} />
            </Box>
        );
    }

    return (
        <Box
            sx={{
                width: thumbSize,
                height: thumbSize,
                borderRadius: 1,
                overflow: 'hidden',
                bgcolor: 'grey.100',
                position: 'relative',
                flexShrink: 0,
            }}
        >
            {isLoading && <Skeleton variant="rectangular" width={thumbSize} height={thumbSize} />}
            <Box
                component="img"
                src={thumbnail}
                alt={`${getDatasetLabel(dataset)} thumbnail`}
                sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: isLoading ? 'none' : 'block',
                }}
                onLoad={() => setIsLoading(false)}
                onError={() => {
                    setIsLoading(false);
                    setHasError(true);
                }}
            />
        </Box>
    );
});

export default DatasetViewerSidebarThumbnail;
