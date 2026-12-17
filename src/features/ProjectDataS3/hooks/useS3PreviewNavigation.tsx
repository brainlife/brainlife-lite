import { useCallback, useEffect, useState } from 'react';
import type { S3Item } from '../s3.helpers';
import { getNextFileIndex, getPreviousFileIndex } from '../components/S3PreviewModal.helpers';

interface S3PreviewNavigationOptions {
    isOpen: boolean;
    files: S3Item[];
    initialFileIndex: number;
    onClose: () => void;
}

function useS3PreviewNavigation({ isOpen, files, initialFileIndex, onClose }: S3PreviewNavigationOptions) {
    const [currentFileIndex, setCurrentFileIndex] = useState(initialFileIndex);
    const [iframeLoading, setIframeLoading] = useState(true);
    const [iframeError, setIframeError] = useState<string | null>(null);

    const [prevPreviewProps, setPrevPreviewProps] = useState({ isOpen, initialFileIndex, files });
    if (
        prevPreviewProps.isOpen !== isOpen ||
        prevPreviewProps.initialFileIndex !== initialFileIndex ||
        prevPreviewProps.files !== files
    ) {
        setPrevPreviewProps({ isOpen, initialFileIndex, files });
        if (isOpen) {
            setCurrentFileIndex(initialFileIndex);
            setIframeLoading(true);
            setIframeError(null);
        }
    }

    const handlePreviousFile = useCallback(() => {
        setCurrentFileIndex((prev) => getPreviousFileIndex(prev, files.length));
        setIframeLoading(true);
        setIframeError(null);
    }, [files.length]);

    const handleNextFile = useCallback(() => {
        setCurrentFileIndex((prev) => getNextFileIndex(prev, files.length));
        setIframeLoading(true);
        setIframeError(null);
    }, [files.length]);

    const handleThumbnailSelect = useCallback((index: number) => {
        setCurrentFileIndex(index);
        setIframeLoading(true);
        setIframeError(null);
    }, []);

    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            if (!isOpen) return;

            if (e.key === 'ArrowLeft') {
                handlePreviousFile();
            } else if (e.key === 'ArrowRight') {
                handleNextFile();
            } else if (e.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [isOpen, handlePreviousFile, handleNextFile, onClose]);

    return {
        currentFileIndex,
        iframeLoading,
        iframeError,
        setIframeLoading,
        setIframeError,
        handlePreviousFile,
        handleNextFile,
        handleThumbnailSelect,
    };
}

export default useS3PreviewNavigation;
