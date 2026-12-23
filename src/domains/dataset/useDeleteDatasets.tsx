import axiosInstance from '@/app/axios.config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { datasetQueries } from './datasetQueries';

function useDeleteDatasets() {
    const queryClient = useQueryClient();
    return useMutation<{ status: string }, AxiosError, { datasetIds: string[]; projectId: string }, [string]>({
        mutationFn: async ({ datasetIds }) => {
            const res = await axiosInstance.delete<{ status: string }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`,
                {
                    data: { ids: datasetIds },
                }
            );
            return res.data;
        },
        onSuccess: (_, { datasetIds, projectId }) => {
            const queryData = queryClient.getQueryData(datasetQueries.project.id(projectId, undefined).queryKey);
            if (queryData) {
                queryClient.setQueryData(datasetQueries.project.id(projectId, undefined).queryKey, {
                    ...queryData,
                    datasets: [...queryData.datasets.filter((d) => !datasetIds.includes(d?._id || ''))],
                });
            }
            for (const id of datasetIds) {
                queryClient.removeQueries({ queryKey: datasetQueries.detail(id).queryKey });
            }
            queryClient.invalidateQueries({
                queryKey: [...datasetQueries.project.root(), 'paginated', projectId],
            });
            queryClient.invalidateQueries({ queryKey: datasetQueries.project.count(projectId).queryKey });
            queryClient.invalidateQueries({ queryKey: ['instance'] });
        },
        mutationKey: ['instance'],
    });
}

export default useDeleteDatasets;
