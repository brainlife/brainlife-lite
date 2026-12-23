import { readRemoteBytes, readRemoteFileInfo } from '@/lib/remoteFile';
import {
    isBigTiffBuffer,
    TIFF_FALLBACK_FULL_LOAD_LIMIT_BYTES,
    TIFF_PREVIEW_RANGE_STEPS,
    tryDecodeTiffToPngDataUrl,
} from '@/ui/TiffImageViewer.helpers';

// Reads a TIFF in growing byte ranges so a huge file is not downloaded just for a preview.
export const loadTiffPreviewDataUrl = async (fileUrl: string, listedFileSize: number | undefined): Promise<string> => {
    if (!fileUrl) {
        throw new Error('Could not generate a URL for this TIFF file.');
    }

    const { size, supportsRanges } = await readRemoteFileInfo(fileUrl);
    const fileSize = size || listedFileSize || 0;

    if (!supportsRanges && fileSize > TIFF_FALLBACK_FULL_LOAD_LIMIT_BYTES) {
        throw new Error('TIFF is very large and byte-range preview is unavailable. Please use Download.');
    }

    let previewDataUrl: string | null = null;

    if (supportsRanges) {
        for (const rangeSize of TIFF_PREVIEW_RANGE_STEPS) {
            const endByte = fileSize ? Math.min(fileSize, rangeSize) - 1 : rangeSize - 1;
            if (endByte < 0) continue;

            const { ok, status, bytes: partialBuffer } = await readRemoteBytes(fileUrl, `bytes=0-${endByte}`);

            if (!ok) {
                throw new Error(`Failed to fetch TIFF preview bytes (${status}).`);
            }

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
        const { ok, status, bytes } = await readRemoteBytes(fileUrl);
        if (!ok) {
            throw new Error(`Failed to fetch TIFF file (${status}).`);
        }
        previewDataUrl = tryDecodeTiffToPngDataUrl(bytes);
    }

    if (!previewDataUrl) {
        throw new Error('Could not decode a quick TIFF preview. Try downloading the file.');
    }

    return previewDataUrl;
};
