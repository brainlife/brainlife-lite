import { memo } from 'react';
import { Box, Grid, Paper, Typography } from '@mui/material';
import type { IProject } from '@/domains/project/Project.model';
import useInView from '@/lib/useInView';
import { getDirectS3UrlForZarrSlice, getS3Url, isZarrSlice, type S3Item } from '../s3.helpers';
import UniversalThumbnail from './UniversalThumbnail';

interface S3PreviewThumbnailItemProps {
    file: S3Item;
    index: number;
    currentFileIndex: number;
    bucketName: string;
    currentPath: string;
    onSelect: (index: number) => void;
    project: IProject | null | undefined;
}

// Memoized to prevent unnecessary re-renders
const S3PreviewThumbnailItem = memo(
    ({ file, index, currentFileIndex, bucketName, currentPath, onSelect, project }: S3PreviewThumbnailItemProps) => {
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

S3PreviewThumbnailItem.displayName = 'S3PreviewThumbnailItem';

export default S3PreviewThumbnailItem;
