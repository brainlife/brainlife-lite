import type { S3Item } from '../s3.helpers';
import { getFileExtension, IMAGE_EXTENSIONS } from '../s3.helpers';

export const isImageFile = (fileName: string): boolean => {
    const ext = getFileExtension(fileName).toLowerCase();
    return IMAGE_EXTENSIONS.includes(ext);
};

export const isTiffFile = (fileName: string): boolean => {
    const ext = getFileExtension(fileName).toLowerCase();
    return ext === 'tif' || ext === 'tiff';
};

export const getPreviousFileIndex = (currentIndex: number, fileCount: number): number =>
    currentIndex > 0 ? currentIndex - 1 : fileCount - 1;

export const getNextFileIndex = (currentIndex: number, fileCount: number): number =>
    currentIndex < fileCount - 1 ? currentIndex + 1 : 0;

export const getAdjacentImageUrls = (
    files: S3Item[],
    currentIndex: number,
    getFileUrl: (fileName: string) => string
): string[] => {
    const nextIndex = getNextFileIndex(currentIndex, files.length);
    const prevIndex = getPreviousFileIndex(currentIndex, files.length);

    return [nextIndex, prevIndex]
        .map((index) => files[index])
        .filter((file) => file && isImageFile(file.name))
        .map((file) => getFileUrl(file.name))
        .filter(Boolean);
};

export const generateIframeContent = (file: S3Item, fileUrl: string) => {
    // If URL generation failed, show error
    if (!fileUrl) {
        return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Error</title>
    <style>
        body {
            margin: 0;
            padding: 40px;
            background: #f5f5f5;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            text-align: center;
            color: #d32f2f;
        }
    </style>
</head>
<body>
    <div>
        <h3>Error Loading File</h3>
        <p>Could not generate valid URL for file: ${file.name}</p>
    </div>
</body>
</html>`;
    }

    const escapedFileName = file.name.replace(/'/g, "\\'").replace(/"/g, '\\"');

    if (isImageFile(file.name)) {
        return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Image Viewer</title>
    <style>
        body {
            margin: 0;
            padding: 20px;
            background: #f5f5f5;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
        }
        .container {
            max-width: 100%;
            max-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        img {
            max-width: 100%;
            max-height: 90vh;
            object-fit: contain;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }
        .error {
            text-align: center;
            color: #666;
            padding: 40px;
        }
    </style>
</head>
<body>
    <div class="container">
        <img src="${fileUrl}" alt="${escapedFileName}" 
             onerror="this.parentElement.innerHTML='&lt;div class=&quot;error&quot;&gt;Failed to load image&lt;/div&gt;'" />
    </div>
</body>
</html>`;
    } else {
        // For non-image files, show unsupported message
        return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Unsupported File</title>
    <style>
        body {
            margin: 0;
            padding: 40px;
            background: #f5f5f5;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            text-align: center;
            color: #666;
        }
    </style>
</head>
<body>
    <div>
        <h3>File Preview Not Available</h3>
        <p>Preview not supported for .${getFileExtension(file.name)} files</p>
        <p><strong>${escapedFileName}</strong></p>
    </div>
</body>
</html>`;
    }
};
