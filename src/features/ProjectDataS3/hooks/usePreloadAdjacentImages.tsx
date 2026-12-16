import type { IProject } from '@/domains/project/Project.model';
import { imageCache } from '@/lib/imageCache';
import { useEffect } from 'react';
import { getS3Url, type S3Item } from '../s3.helpers';
import { getAdjacentImageUrls } from '../components/S3PreviewModal.helpers';

interface PreloadAdjacentImagesOptions {
    isOpen: boolean;
    files: S3Item[];
    currentFileIndex: number;
    bucketName: string;
    currentPath: string;
    project: IProject | null | undefined;
}

function usePreloadAdjacentImages({
    isOpen,
    files,
    currentFileIndex,
    bucketName,
    currentPath,
    project,
}: PreloadAdjacentImagesOptions) {
    useEffect(() => {
        if (!isOpen || files.length <= 1) return;

        getAdjacentImageUrls(files, currentFileIndex, (name) =>
            getS3Url(project, bucketName, currentPath, name)
        ).forEach((url) => {
            imageCache.preloadImage(url).catch(() => {
                // Silently handle preload failures
            });
        });
    }, [currentFileIndex, files, isOpen, bucketName, currentPath, project]);
}

export default usePreloadAdjacentImages;
