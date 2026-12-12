import axiosInstance from '@/app/axios.config';
import { ITask } from './Instance.model';
import { IGAArchive } from '@/domains/publication/Publication.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { taskQueries } from '@/domains/task/taskQueries';

export enum ProjectAnalysesModalNewNotebookListItemTemplateApp {
    PYTHON_APP = 'brainlife/ga-python',
    MATLAB_APP = 'brainlife/ga-octave',
}

export enum ProjectAnalysesModalNewNotebookListItemTemplate {
    PYTHON = 'BLANK_TEMPLATE_PYTHON',
    MATLAB = 'BLANK_TEMPLATE_MATLAB',
}

/**
 * This will create a new task and launch it in amaretti
 */
function useCreateTaskById() {
    const queryClient = useQueryClient();
    return useMutation<
        ITask,
        AxiosError,
        { instanceId: string | undefined; groupId: number | undefined; analysis: IGAArchive },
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

            const res = await axiosInstance.post<ITask>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}secondary/launchga`,
                analysisConfig
            );
            return res.data;
        },
        onSuccess: (res, args) => {
            queryClient.setQueryData(taskQueries.detail(res._id).queryKey, res);

            const queryKey = taskQueries.project.groupAnalysis(args.groupId, args.instanceId).queryKey;

            const cachedTasks = queryClient.getQueryData(queryKey);
            if (!cachedTasks) return;

            queryClient.setQueryData(queryKey, [...cachedTasks, res]);
        },
        mutationKey: ['tasks'],
    });
}

export default useCreateTaskById;
