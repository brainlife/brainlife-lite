import axiosInstance from '@/app/axios.config';
import { datasetQueries } from '@/domains/dataset/datasetQueries';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

export interface S3DatatypeFileMapping {
    id: string;
    path: string;
}

export interface S3VirtualDatasetInput {
    files: S3DatatypeFileMapping[];
    desc?: string;
    meta?: {
        subject?: string;
        session?: string;
        run?: string;
    };
}

export interface RegisterS3VirtualDatasetsRequest {
    project: string;
    datatype: string;
    datasets: S3VirtualDatasetInput[];
}

interface RegisterS3VirtualDatasetsResponse {
    created: IDataset[];
    existing: IDataset[];
    count: number;
}

export default function useRegisterS3VirtualDatasets() {
    const queryClient = useQueryClient();

    return useMutation<
        RegisterS3VirtualDatasetsResponse,
        AxiosError<{ message?: string; errors?: string[] }>,
        RegisterS3VirtualDatasetsRequest
    >({
        mutationFn: async (body) => {
            const response = await axiosInstance.post<RegisterS3VirtualDatasetsResponse>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/external/s3`,
                body
            );
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: datasetQueries.project.root() });
        },
    });
}
