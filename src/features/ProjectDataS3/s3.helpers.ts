// A file or folder in a project's S3 listing (shared by the S3 data page, its components and hooks).
export interface S3Item {
    name: string;
    path: string;
    type: 'file' | 'folder';
    size?: number;
    selected: boolean;
    modified?: string;
}

// Supported file extensions for different purposes
export const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'tiff', 'tif'];
export const NIFTI_EXTENSIONS = ['nii', 'nii.gz', 'mgz', 'mgh'];
export const NEUROIMAGING_EXTENSIONS = [...NIFTI_EXTENSIONS]; // Remove zarr from here since it's handled differently
export const VISUALIZABLE_EXTENSIONS = [...IMAGE_EXTENSIONS, ...NEUROIMAGING_EXTENSIONS];

// Zarr-specific detection functions
export const isZarrDirectory = (fileName: string): boolean => {
    return fileName.toLowerCase().endsWith('.zarr');
};

export const isZarrSlice = (fileName: string, parentPath?: string): boolean => {
    // Check if this is a slice folder inside a .zarr directory (PS-OCT data uses Slice_N pattern)
    const isSlicePattern = /^Slice_\d+$/i.test(fileName);
    // Check if this is a position folder for tract-tracing data inside a .zarr directory (uses PosN pattern, may have prefix)
    const isPosPattern = /Pos\d+$/i.test(fileName);
    const isInZarrDir = parentPath ? parentPath.toLowerCase().includes('.zarr') : false;
    return (isSlicePattern || isPosPattern) && isInZarrDir;
};

// Check if a file/folder should be treated as a neuroimaging item for visualization
export const isNeuroimagingItem = (fileName: string, itemType: 'file' | 'folder', parentPath?: string): boolean => {
    if (itemType === 'file') {
        const ext = getFileExtension(fileName).toLowerCase();
        return NEUROIMAGING_EXTENSIONS.includes(ext);
    } else if (itemType === 'folder') {
        // Check if it's a Zarr slice folder
        return isZarrSlice(fileName, parentPath);
    }
    return false;
};

// Import IProject type for S3 prefix determination
import { IProject } from '@/domains/project/Project.model';
import { isTextPreviewableFile } from '@/ui/TextPreviewDialog.helpers';

// Determine S3 prefix based on project configuration
export const getS3Prefix = (project: IProject | null | undefined): string => {
    if (!project) return '';

    // Use storage_config.prefix if available
    if (project.storage_config?.prefix) {
        // Ensure prefix ends with / if it doesn't already
        const prefix = project.storage_config.prefix;
        return prefix.endsWith('/') ? prefix : `${prefix}/`;
    }

    // Fallback logic for projects without storage_config.prefix
    // This maintains backward compatibility
    if (project.group_id === 1 || project.name?.toLowerCase().includes('cmc')) {
        return 'CMC/';
    }

    // Default to empty prefix for projects that don't need one
    return '';
};

export const getFileExtension = (filename: string) => {
    if (!filename || typeof filename !== 'string') return '';

    // Handle compound extensions like .nii.gz
    const lowerFilename = filename.toLowerCase();

    // Check for common compound extensions first
    const compoundExtensions = ['.nii.gz', '.tar.gz', '.tar.bz2', '.tar.xz'];

    for (const compoundExt of compoundExtensions) {
        if (lowerFilename.endsWith(compoundExt)) {
            return compoundExt.substring(1); // Remove the leading dot
        }
    }

    // Fall back to single extension
    const lastDotIndex = filename.lastIndexOf('.');
    if (lastDotIndex === -1 || lastDotIndex === filename.length - 1) return '';
    return filename.substring(lastDotIndex + 1).toLowerCase();
};

export const getFilenameFromContentDisposition = (cd: string | null): string | null => {
    if (!cd || typeof cd !== 'string') return null;
    // Try filename*= (RFC 5987)
    const rfc5987 = /filename\*=([^']*)'[^']*'([^;]+)$/i.exec(cd);
    if (rfc5987 && rfc5987[2]) {
        try {
            return decodeURIComponent(rfc5987[2]);
        } catch {
            return rfc5987[2];
        }
    }
    // Try plain filename="..."
    const plain = /filename\s*=\s*"?([^";]+)"?/i.exec(cd);
    if (plain && plain[1]) return plain[1];
    return null;
};

export const saveBlob = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || 'download';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }, 0);
};

// Generate direct S3 URL for Zarr slice directories (bypasses proxy for Neuroglancer compatibility)
export const getDirectS3UrlForZarrSlice = (
    project: IProject | null | undefined,
    bucketName: string,
    currentPath: string,
    sliceFolderName: string
): string => {
    try {
        const safePath = currentPath.replace(/[^a-zA-Z0-9\-_./]/g, (char) => encodeURIComponent(char));
        const safeSliceName = sliceFolderName.replace(/[^a-zA-Z0-9\-_.]/g, (char) => encodeURIComponent(char));

        // Always include project prefix for all buckets
        const projectPrefix = getS3Prefix(project);
        // For Zarr slices, we need to point to the directory path with trailing slash
        const fullPath = `${projectPrefix}${safePath}${safeSliceName}/`;

        if (bucketName === 'apex-connects') {
            // Use direct S3 URL with us-east-2 region for apex-connects
            const url = `https://${bucketName}.s3.us-east-2.amazonaws.com/${fullPath}`;
            return url;
        } else {
            // For other buckets, use standard AWS S3 URL format
            const url = `https://${bucketName}.s3.amazonaws.com/${fullPath}`;
            return url;
        }
    } catch (error) {
        console.error('Error generating direct S3 URL for Zarr slice:', error, {
            bucketName,
            currentPath,
            sliceFolderName,
        });
        return '';
    }
};

// Generate S3 URL for file access (works for all file types including neuroimaging and thumbnails)
export const getS3Url = (
    project: IProject | null | undefined,
    bucketName: string,
    currentPath: string,
    fileName: string
): string => {
    try {
        const safePath = currentPath.replace(/[^a-zA-Z0-9\-_./]/g, (char) => encodeURIComponent(char));
        const safeFileName = fileName.replace(/[^a-zA-Z0-9\-_.]/g, (char) => encodeURIComponent(char));

        // Always include project prefix for all buckets
        const projectPrefix = getS3Prefix(project);
        const fullPath = `${projectPrefix}${safePath}${safeFileName}`;

        if (bucketName === 'apex-connects') {
            // Use direct S3 URL with us-east-2 region for apex-connects (CORS is properly configured)
            const url = `https://${bucketName}.s3.us-east-2.amazonaws.com/${fullPath}`;
            return url;
        } else {
            // For other buckets, use standard AWS S3 URL format
            const url = `https://${bucketName}.s3.amazonaws.com/${fullPath}`;
            return url;
        }
    } catch (error) {
        console.error('Error generating S3 URL:', error, { bucketName, currentPath, fileName });
        return '';
    }
};

export const isVisualizableItem = (item: S3Item, currentPath: string): boolean => {
    if (item.type === 'file') {
        const ext = getFileExtension(item.name).toLowerCase();
        return VISUALIZABLE_EXTENSIONS.includes(ext);
    }
    return isNeuroimagingItem(item.name, item.type, currentPath);
};

export const isPreviewableItem = (item: S3Item, currentPath: string): boolean => {
    if (isVisualizableItem(item, currentPath)) return true;
    return item.type === 'file' && isTextPreviewableFile(item.name);
};

export const formatS3Date = (date: string) => {
    if (!date) return '';
    const parsed = new Date(date);
    if (isNaN(parsed.getTime())) return '';
    return parsed.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};
