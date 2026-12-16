import axiosInstance from '@/app/axios.config';
import { useMutation } from '@tanstack/react-query';
import { AxiosProgressEvent } from 'axios';

function useDownloadSingleFile() {
    return useMutation({
        mutationFn: async ({
            projectId,
            filePath,
            onDownloadProgress,
        }: {
            projectId: string;
            filePath: string;
            onDownloadProgress: (progressEvent: AxiosProgressEvent) => void;
        }) => {
            const downloadUrl = `${import.meta.env.VITE_WAREHOUSE_API_URL}/files/${projectId}/download/${encodeURI(filePath)}`;

            return axiosInstance.get(downloadUrl, {
                responseType: 'blob',
                onDownloadProgress: onDownloadProgress,
            });
        },
    });
}

export default useDownloadSingleFile;
