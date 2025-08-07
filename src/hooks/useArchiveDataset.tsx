import axiosInstance from '@/axios.config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useArchiveDataset() {
    const queryClient = useQueryClient();

    return useMutation<
        AxiosResponse,
        AxiosError,
        { projectId: string; outputId: string; taskId: string; desc?: string },
        unknown
    >({
        mutationFn: ({ projectId, outputId, taskId, desc }) => {
            return axiosInstance.post(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`, {
                project: projectId,
                output_id: outputId,
                task_id: taskId,
                desc: desc,
            });
        },
        onSuccess: (_res, { projectId }) => {
            queryClient.invalidateQueries({ queryKey: ['dataset', projectId] });
        },
    });
}

export default useArchiveDataset;
