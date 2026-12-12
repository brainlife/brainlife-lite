import axiosInstance from '@/app/axios.config';
import { ITask } from '@/domains/instance/Instance.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { instanceQueries } from '@/domains/instance/instanceQueries';
import { taskQueries } from '@/domains/task/taskQueries';

function useStageData() {
    const queryClient = useQueryClient();
    return useMutation<
        AxiosResponse<{ message: string; task: ITask }>,
        AxiosError,
        { instanceId: string; datasetIds: string[] },
        [string]
    >({
        mutationFn: ({ instanceId, datasetIds }) => {
            return axiosInstance.post<{ message: string; task: ITask }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/stage`,
                {
                    instance_id: instanceId,
                    dataset_ids: datasetIds,
                }
            );
        },
        onSuccess: (_res, { instanceId }) => {
            queryClient.invalidateQueries({ queryKey: taskQueries.byInstanceId.root() });
            queryClient.invalidateQueries({ queryKey: taskQueries.project.root() });
            queryClient.invalidateQueries({ queryKey: instanceQueries.byId(instanceId).queryKey });
            queryClient.invalidateQueries({ queryKey: instanceQueries.project.root() });
        },
    });
}

export default useStageData;
