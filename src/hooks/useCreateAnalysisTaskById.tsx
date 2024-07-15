import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import {
    ProjectAnalysesModalNewNotebookListItemTemplate,
    ProjectAnalysesModalNewNotebookListItemTemplateApp,
} from '../features/ProjectAnalyses/components/ProjectAnalysesModalNew';
import axiosInstance from '@/axios.config';
import { ITask } from '@models/Analysis.model';
import { IGAArchive } from '@models/Publication.model';

/**
 * This will create a new task and launch it in amaretti
 */
function useCreateTaskById() {
    const queryClient = useQueryClient();
    return useMutation<
        AxiosResponse<ITask>,
        AxiosError,
        { instanceId: string | undefined; analysis: IGAArchive },
        [string]
    >({
        mutationFn: async ({ instanceId, analysis }) => {
            if (!instanceId) throw new Error('No instance id');
            const analysisConfig: ITask = {
                instance_id: instanceId,
                name: 'Python3',
                desc: '',
                config: {
                    container: analysis.container,
                    app: '',
                },
                deps_config: [],
            };

            if (analysis.dataset_id) {
                const stageRes = await axiosInstance.post<{ task: ITask; message: string }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/stage`,
                    {
                        instance_id: instanceId,
                        dataset_ids: [analysis.dataset_id],
                    }
                );
                // Note: only add the notebook property IF we are grabbing a notebook that exists in staging.
                // brainlife/ga-launcher (https://github.com/brainlife/ga-launcher) is used and start.sh will fail
                // if the notebook property is an empty string as it will treat the empty string as a path.
                analysisConfig.config!.notebook = `../${stageRes.data.task._id}/${analysis.dataset_id}/notebook`;
                analysisConfig.deps_config = [{ task: stageRes.data.task._id as string }];
            } else if (analysis._id === ProjectAnalysesModalNewNotebookListItemTemplate.PYTHON) {
                analysisConfig.config!.app = ProjectAnalysesModalNewNotebookListItemTemplateApp.PYTHON_APP;
            } else if (analysis._id === ProjectAnalysesModalNewNotebookListItemTemplate.MATLAB) {
                analysisConfig.config!.app = ProjectAnalysesModalNewNotebookListItemTemplateApp.MATLAB_APP;
            }

            return await axiosInstance.post(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}secondary/launchga`,
                analysisConfig
            );
        },
        onSuccess: (res) => {
            queryClient.setQueryData(['task', res.data._id], res);
            const tasksQueryData = queryClient.getQueryData(['tasks', res.data.instance_id]) as AxiosResponse<{
                tasks: ITask[];
            }>;

            if (!tasksQueryData) return;

            queryClient.setQueryData(['tasks', res.data.instance_id], {
                ...tasksQueryData,
                data: { tasks: [...tasksQueryData.data.tasks, res.data] },
            });
        },
        mutationKey: ['tasks'],
    });
}

export default useCreateTaskById;
