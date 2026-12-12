import axiosInstance from '@/app/axios.config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { datasetQueries } from './datasetQueries';

function useArchiveDataset() {
    const queryClient = useQueryClient();

    return useMutation<
        AxiosResponse,
        AxiosError,
        { projectId: string; outputId: string; taskId: string; desc?: string },
        unknown
    >({
        mutationFn: async ({ projectId, outputId, taskId, desc }) => {
            const res = await axiosInstance.post(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`, {
                project: projectId,
                output_id: outputId,
                task_id: taskId,
                desc: desc,
            });
            return res.data;
        },
        onSuccess: (_res, { projectId }) => {
            queryClient.invalidateQueries({ queryKey: datasetQueries.project.id(projectId, undefined).queryKey });
            queryClient.invalidateQueries({ queryKey: datasetQueries.project.count(projectId).queryKey });
            queryClient.invalidateQueries({
                queryKey: [...datasetQueries.project.root(), 'paginated', projectId],
            });
        },
    });
}

export default useArchiveDataset;
