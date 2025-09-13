import axiosInstance from '@/axios.config';
import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { createAppRuleIdentifier } from '@/components/Flowchart/FlowchartPlayground.utils';
import { IInstanceAndTasks } from '@/features/ProjectProcessingPipeline/hooks/useGetInstancesAndTasksFromGroupId';
import { ITask } from '@/models/Instance.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { instanceTasksCompositeQueries } from './instanceTasksCompositeQueries';

function useCreateTask() {
    const queryClient = useQueryClient();
    return useMutation<{ message: string; task: ITask }, AxiosError, ITask, undefined>({
        mutationFn: async (task) => {
            const res = await axiosInstance.post<{ message: string; task: ITask }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                task
            );
            return res.data;
        },
        onSuccess: (res) => {
            const resTask = res.task;

            if (!resTask._group_id) return;

            const cached = queryClient.getQueryData(
                instanceTasksCompositeQueries.groupLegacy.filters(resTask._group_id, 'playground').queryKey
            );
            if (!cached) return;

            const foundInstanceIndex = cached.findIndex(
                (instanceTasks) => instanceTasks.instance._id === resTask?.instance_id
            );
            if (foundInstanceIndex < 0) return;

            const updatedTasks: IFlowchartTask[] = [
                ...cached[foundInstanceIndex].tasks,
                {
                    ...resTask,
                    appRuleIdentifier: createAppRuleIdentifier(resTask?.config?._app as string, resTask?.config),
                },
            ];

            const update = [...cached];
            update[foundInstanceIndex] = {
                ...update[foundInstanceIndex],
                tasks: updatedTasks,
            };

            queryClient.setQueryData(
                instanceTasksCompositeQueries.groupLegacy.filters(resTask._group_id, 'playground').queryKey,
                update
            );
        },
    });
}

export default useCreateTask;
