import useDownloadMultipleFiles from '@/domains/taskFile/useDownloadMultipleFiles';
import useDownloadSingleFile from '@/domains/taskFile/useDownloadSingleFile';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { toDownloadProgress, type DownloadProgress } from '../ProjectDataS3.helpers';
import { getFilenameFromContentDisposition, saveBlob, type S3Item } from '../s3.helpers';

function useS3Downloads(projectId: string | undefined, currentPath: string, selectedItems: S3Item[]) {
    const { enqueueSnackbar } = useSnackbar();
    const { mutateAsync: downloadMultipleFiles } = useDownloadMultipleFiles();
    const { mutateAsync: downloadFile, isPending: downloadSingleFileIsPending } = useDownloadSingleFile();
    const [openSnackbar, setOpenSnackbar] = useState(false);
    const [downloadProgress, setDownloadProgress] = useState<DownloadProgress>();

    const handleDownloadSingleFile = async (file: S3Item) => {
        if (!projectId || downloadSingleFileIsPending) return;
        try {
            const total = file.size || 0;
            setDownloadProgress(undefined);
            setOpenSnackbar(true);

            const response = await downloadFile({
                projectId: projectId,
                filePath: file.path,
                onDownloadProgress: (progressEvent) => {
                    setDownloadProgress(
                        toDownloadProgress('single', progressEvent.loaded, total || progressEvent.total || undefined)
                    );
                },
            });

            setDownloadProgress(undefined);
            setOpenSnackbar(false);
            enqueueSnackbar('Download complete', { variant: 'success' });

            const contentType = response.headers?.['content-type'] || response.headers?.['Content-Type'];
            const cd: unknown = response.headers?.['content-disposition'] || response.headers?.['Content-Disposition'];
            const filename = getFilenameFromContentDisposition(cd) || file.name;

            const blob = new Blob([response.data], {
                type: typeof contentType === 'string' && contentType ? contentType : 'application/octet-stream',
            });
            saveBlob(blob, filename);
        } catch (error) {
            console.error('Error downloading file:', error);
            enqueueSnackbar('Error downloading file', { variant: 'error' });
            setOpenSnackbar(false);
            setDownloadProgress(undefined);
        }
    };

    const handleDownloadMultipleItems = async (items: S3Item[]) => {
        if (!projectId) return;

        try {
            setDownloadProgress(undefined);
            setOpenSnackbar(true);

            const response = await downloadMultipleFiles({
                projectId,
                currentPrefix: currentPath,
                items,
                onDownloadProgressCallback: (progressEvent) => {
                    setDownloadProgress(
                        toDownloadProgress('multiple', progressEvent.loaded, progressEvent.total || undefined)
                    );
                },
            });

            setDownloadProgress(undefined);
            setOpenSnackbar(false);
            enqueueSnackbar('Download complete', { variant: 'success' });

            const contentType = response.headers?.['content-type'] ?? response.headers?.['Content-Type'];
            const cd: unknown = response.headers?.['content-disposition'] ?? response.headers?.['Content-Disposition'];
            const filename = getFilenameFromContentDisposition(cd) ?? `selected_items_${Date.now()}.tar`;

            const blob = new Blob([response.data], {
                type: typeof contentType === 'string' && contentType ? contentType : 'application/x-tar',
            });
            saveBlob(blob, filename);
        } catch (error) {
            console.error('Error downloading multiple items:', error);
            enqueueSnackbar('Error downloading', { variant: 'error' });
            setOpenSnackbar(false);
            setDownloadProgress(undefined);
        }
    };

    const handleSelectedDownload = async () => {
        if (selectedItems.length === 0) return;

        if (selectedItems.length === 1 && selectedItems[0].type === 'file') {
            await handleDownloadSingleFile(selectedItems[0]);
        } else {
            await handleDownloadMultipleItems(selectedItems);
        }
    };

    const handleItemDownload = (item: S3Item) => {
        if (item.type === 'file') {
            void handleDownloadSingleFile(item);
        } else {
            void handleDownloadMultipleItems([item]);
        }
    };

    const handleProgressClose = () => setOpenSnackbar(false);

    return {
        openSnackbar,
        downloadProgress,
        downloadSingleFileIsPending,
        handleDownloadSingleFile,
        handleSelectedDownload,
        handleItemDownload,
        handleProgressClose,
    };
}

export default useS3Downloads;
