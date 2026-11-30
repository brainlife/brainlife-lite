import axiosInstance from '@/axios.config';
import { useMutation } from '@tanstack/react-query';
import { AxiosProgressEvent } from 'axios';
import type { S3Item } from '../helpers/s3.helpers';

function useDownloadMultipleFiles() {
    return useMutation({
        mutationFn: async ({
            projectId,
            currentPrefix,
            items,
            onDownloadProgressCallback,
        }: {
            projectId: string;
            currentPrefix: string;
            items: S3Item[];
            onDownloadProgressCallback: (progress: AxiosProgressEvent) => void;
        }) => {
            const itemPaths = items.map((item) => item.name);

            const response = await axiosInstance.get(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}files/${projectId}/download-multiple`,
                {
                    params: { prefix: currentPrefix, paths: itemPaths },
                    responseType: 'blob',
                    onDownloadProgress: onDownloadProgressCallback,
                }
            );

            return response;
        },
    });
}

export default useDownloadMultipleFiles;
