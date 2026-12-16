import axiosInstance from '@/app/axios.config';
import { useMutation } from '@tanstack/react-query';

function useGetDownloadMultipleTotal() {
    return useMutation({
        mutationFn: async ({
            projectId,
            currentPrefix,
            items,
        }: {
            projectId: string;
            currentPrefix: string;
            items: { name: string }[];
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
