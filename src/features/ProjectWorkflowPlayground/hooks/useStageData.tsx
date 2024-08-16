import axiosInstance from '@/axios.config';
import { ITask } from '@/models/Instance.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { IInstanceAndTasks } from '@/features/ProjectWorkflowPlayground/hooks/useGetInstanceAndTasksFromId';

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
        onSuccess: (res) => {
            const instanceId = res.data.task.instance_id;

            const queryData = queryClient.getQueryData(['instance', 'tasks', instanceId]) as IInstanceAndTasks;

            const queryDataUpdate: IInstanceAndTasks = {
                ...queryData,
                tasks: [...queryData.tasks, res.data.task],
            };

            queryClient.setQueryData(['instance', 'tasks', instanceId], queryDataUpdate);
        },
    });
}

export default useStageData;
