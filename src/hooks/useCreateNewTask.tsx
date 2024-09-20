import axiosInstance from '@/axios.config';
import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { createAppRuleIdentifier } from '@/features/ProjectWorkflowPipeline/components/PipelineFlowchart.helpers';
import { IInstanceAndTasks } from '@/features/ProjectWorkflowPipeline/hooks/useGetInstancesAndTasksFromGroupId';
import { ITask } from '@/models/Instance.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useCreateTask() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse<{ message: string; task: ITask }>, AxiosError, ITask, undefined>({
        mutationFn: (task) => {
            return axiosInstance.post<{ message: string; task: ITask }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                task
            );
        },
        onSuccess: (res) => {
            const resTask = res.data.task;

            if (!resTask._group_id) return;

            const instancesTasks = queryClient.getQueryData([
                'instances',
                'tasks',
                resTask._group_id,
            ]) as IInstanceAndTasks[];

            if (!instancesTasks) return;

            const foundInstanceIndex = instancesTasks.findIndex(
                (instanceTasks) => instanceTasks.instance._id === resTask?.instance_id
            );
            if (foundInstanceIndex < 0) return;

            const updatedTasks: IFlowchartTask[] = [
                ...instancesTasks[foundInstanceIndex].tasks,
                {
                    ...resTask,
                    appRuleIdentifier: createAppRuleIdentifier(resTask?.config?._app as string, resTask?.config),
                },
            ];

            const update = [...instancesTasks];
            update[foundInstanceIndex] = {
                ...update[foundInstanceIndex],
                tasks: updatedTasks,
            };

            queryClient.setQueryData(['instances', 'tasks', resTask._group_id], update);
        },
    });
}

export default useCreateTask;
