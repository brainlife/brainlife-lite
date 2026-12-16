import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import type { S3Item } from '../s3.helpers';
import { isImageFile, isTiffFile } from '../components/S3PreviewModal.helpers';
import { loadTiffPreviewDataUrl } from '../components/S3PreviewModal.tiff.helpers';

interface TiffPreviewOptions {
    isOpen: boolean;
    currentFile: S3Item | undefined;
    currentFileUrl: string;
    setIframeLoading: Dispatch<SetStateAction<boolean>>;
    setIframeError: Dispatch<SetStateAction<string | null>>;
}

// TIFF images are not consistently supported by <img> across browsers, so decode them here.
function useTiffPreview({ isOpen, currentFile, currentFileUrl, setIframeLoading, setIframeError }: TiffPreviewOptions) {
    const [tiffPreviewUrl, setTiffPreviewUrl] = useState<string | null>(null);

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

                const previewDataUrl = await loadTiffPreviewDataUrl(currentFileUrl, currentFile.size);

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

        void loadTiffPreview();

        return () => {
            cancelled = true;
        };
    }, [isOpen, currentFile, currentFileUrl, setIframeLoading, setIframeError]);

    return tiffPreviewUrl;
}

export default useTiffPreview;
