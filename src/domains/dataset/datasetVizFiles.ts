import axiosInstance from '@/app/axios.config';

export async function listDatasetVizFiles(datasetId: string) {
    const response = await axiosInstance.get<{ files: { name: string; size?: number }[] }>(
        `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/${datasetId}/viz-list`
    );
    return response.data.files || [];
}
