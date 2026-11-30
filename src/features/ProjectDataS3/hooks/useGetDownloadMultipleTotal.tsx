import axiosInstance from '@/axios.config';
import { useMutation } from '@tanstack/react-query';
import type { S3Item } from '../helpers/s3.helpers';

function useGetDownloadMultipleTotal() {
    return useMutation({
        mutationFn: async ({
            projectId,
            currentPrefix,
            items,
        }: {
            projectId: string;
            currentPrefix: string;
            items: S3Item[];
        }) => {
            const itemPaths = items.map((item) => item.name);

            const res = await axiosInstance.head(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}files/${projectId}/download-multiple`,
                { params: { prefix: currentPrefix, paths: itemPaths } }
            );
            return parseInt(String(res.headers['content-length'] ?? res.headers['Content-Length'] ?? '0'), 10);
        },
    });
}

export default useGetDownloadMultipleTotal;
