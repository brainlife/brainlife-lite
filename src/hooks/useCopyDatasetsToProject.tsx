import axiosInstance from '@/axios.config';
import { IDataset } from '@/models/Dataset.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useCopyDatasetsToProject() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse, AxiosError, { datasetIds: string[]; projectToCopyTo: string }, unknown>({
        mutationFn: ({ datasetIds, projectToCopyTo }) =>
            axiosInstance.post<IDataset[]>(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/copy`, {
                dataset_ids: datasetIds,
                project: projectToCopyTo,
            }),
        onSuccess: (res, { projectToCopyTo }) => {
            const queryData = queryClient.getQueryData(['dataset', projectToCopyTo, undefined]) as AxiosResponse<{
                count: number;
                size: number;
                datasets: IDataset[];
            }>;

            if (!queryData) return;

            queryClient.setQueryData(['dataset', projectToCopyTo, undefined], {
                ...queryData,
                data: {
                    ...queryData.data,
                    datasets: [...queryData.data.datasets, ...res.data],
                },
            });
            queryClient.invalidateQueries({ predicate: (query) => query.queryKey.includes('instance') });
        },
    });
}

export default useCopyDatasetsToProject;
