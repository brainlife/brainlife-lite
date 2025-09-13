import axiosInstance from '@/axios.config';
import { createAppRuleIdentifier } from '@/components/Flowchart/FlowchartPlayground.utils';
import { IInstanceAndTasks } from '@/features/ProjectProcessingPipeline/hooks/useGetInstancesAndTasksFromGroupId';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import { ITask } from '@/models/Instance.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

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

            const cachedData = queryClient.getQueryData(instanceTasksCompositeQueries.instance.id(instanceId).queryKey);
            if (!cachedData) return;

            const queryDataUpdate: IInstanceAndTasks = {
                ...cachedData,
                tasks: [
                    ...cachedData.tasks,
                    {
                        ...res.data.task,
                        appRuleIdentifier: createAppRuleIdentifier(
                            res.data.task.config?._app as string,
                            res.data.task.config
                        ),
                    },
                ],
            };

            queryClient.setQueryData(instanceTasksCompositeQueries.instance.id(instanceId).queryKey, queryDataUpdate);
        },
    });
}

export default useStageData;
