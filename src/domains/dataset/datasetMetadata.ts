import axiosInstance from '@/app/axios.config';

export interface DatasetMetadata {
    subject?: string;
    datatype?: string;
    datatype_tags?: string[];
    cohort?: string;
}

export async function fetchDatasetMetadataByIds(datasetIds: string[]) {
    const response = await axiosInstance.post<{ byDataset?: Record<string, DatasetMetadata> }>(
        `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/meta-by-ids`,
        { datasetIds }
    );
    return response.data.byDataset || {};
}

export async function fetchDatasetCohortsByIds(datasetIds: string[]) {
    const response = await axiosInstance.post<{ byDataset?: Record<string, string> }>(
        `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/cohorts-by-keys`,
        { datasetIds }
    );
    return response.data.byDataset || {};
}
