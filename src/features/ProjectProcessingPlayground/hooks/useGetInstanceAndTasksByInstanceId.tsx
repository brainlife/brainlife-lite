import axiosInstance from '@/axios.config';
import { createAppRuleIdentifier } from '@/components/Flowchart/FlowchartPlayground.utils';
import { IInstanceAndTasks } from '@/features/ProjectProcessingPipeline/hooks/useGetInstancesAndTasksFromGroupId';
import { IInstance, ITask, ITaskConfig } from '@models/Instance.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

const modifyIncomingFreesurferConfig = (config: ITaskConfig) => {
    /**
     * Temporary fix: freesurfer adds two datatype tags https://github.com/brainlife/app-freesurfer/blob/7.3.2/freesurfer.sh#L84-L89
     * however the task output itself does not reflect this. We have to update in the frontend
     * TODO: fix this in the BE so that the output reflects the updated thalamic_nuclei and hippocampal tags
     */
    // const taskConfig = { ...config };
    // if (config?._app === '5fe1056057aacd480f2f8e48' || config?._app === '62fa925519b13f0a0edd5c7c') {
    //     // the two freesurfer apps
    //     const updatedConfig = { ...config };
    //     updatedConfig._outputs?.forEach((output) => {
    //         if (updatedConfig.thalamicnuclei) {
    //             output.datatype_tags = [...(output.datatype_tags || []), 'thalamic_nuclei'];
    //         }
    //         if (updatedConfig.hippocampal) {
    //             output.datatype_tags = [...(output.datatype_tags || []), 'hippocampal'];
    //         }
    //     });
    // }
    // return taskConfig;
    return config;
};

export const getInstanceAndTasksByIdHelper = async (instanceId: string) => {
    const instanceRes = await axiosInstance.get<{ instances: IInstance[] }>(
        `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
        {
            params: {
                find: JSON.stringify({ _id: instanceId }),
                limit: 1,
            },
        }
    );
    const tasksRes = await axiosInstance.get<{ tasks: ITask[] }>(`${import.meta.env.VITE_AMARETTI_API_URL}task`, {
        params: {
            find: JSON.stringify({
                instance_id: instanceId,
                status: { $ne: 'removed' },
                service: { $ne: 'brainlife/validator-neuro-anat' },
            }),
            sort: 'create_date',
            limit: 1000,
        },
    });
    return {
        instance: instanceRes.data.instances[0],
        tasks: tasksRes.data.tasks.map((task) => {
            return {
                ...task,
                appRuleIdentifier: createAppRuleIdentifier(task.config?._app as string, task.config),
                config: modifyIncomingFreesurferConfig(task.config as ITaskConfig),
            };
        }),
    };
};

function useGetInstanceAndTasksFromInstanceId(instanceId?: string) {
    return useQuery<Promise<IInstanceAndTasks>, AxiosError, IInstanceAndTasks, [string, string | undefined, string]>({
        queryKey: ['instance', instanceId, 'tasks'],
        queryFn: async () => {
            return getInstanceAndTasksByIdHelper(instanceId as string);
        },
        enabled: !!instanceId,
    });
}

export default useGetInstanceAndTasksFromInstanceId;
