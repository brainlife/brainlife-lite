import axiosInstance from '@/axios.config';
import { IDataset } from '@/models/Dataset.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useDeleteDatasets() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse, AxiosError, { datasetIds: string[]; projectId: string }, [string]>({
        mutationFn: ({ datasetIds }) => {
            return axiosInstance.delete(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`, {
                data: { ids: datasetIds },
            });
        },
        onSuccess: (res, { datasetIds, projectId }) => {
            const queryData = queryClient.getQueryData(['dataset', projectId, undefined]) as AxiosResponse<{
                count: number;
                size: number;
                datasets: IDataset[];
            }>;
            if (!queryData) return;

            queryClient.setQueryData(['dataset', projectId, undefined], {
                ...queryData,
                data: {
                    ...queryData.data,
                    datasets: [...queryData.data.datasets.filter((d) => !datasetIds.includes(d?._id || ''))],
                },
            });
            queryClient.invalidateQueries({ predicate: (query) => query.queryKey.includes('instance') });
        },
        mutationKey: ['instance'],
    });
}

export default useDeleteDatasets;
