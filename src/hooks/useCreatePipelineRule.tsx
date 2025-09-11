import axiosInstance from '@/axios.config';
import { IRule } from '@/models/Pipeline.model';
import { IProject } from '@/models/Project.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { v4 as uuid } from 'uuid';
import useUpdatePipelineGroupById from './useUpdatePipelineGroupById';
import { getProjectByIdHelper, projectQueries } from './projectQueries';

function useCreatePipelineRule() {
    const queryClient = useQueryClient();
    const { mutateAsync } = useUpdatePipelineGroupById();

    return useMutation<IRule, AxiosError, { rule: IRule; projectId: string }, undefined>({
        mutationFn: async ({ rule, projectId }) => {
            const res = await axiosInstance.post<IRule>(`${import.meta.env.VITE_WAREHOUSE_API_URL}rule`, rule);

            let project: IProject | null | undefined = queryClient.getQueryData(
                projectQueries.detail(projectId).queryKey
            );
            if (!project) {
                project = await getProjectByIdHelper(projectId);
            }
            if (!project) throw new Error('no project found for rule');

            let pipelinesUpdate = project.pipelines;
            if (!project.pipelines) {
                // there is no pipeline defined, we need to create one
                pipelinesUpdate = {
                    items: [],
                    type: 'group',
                    open: true,
                    name: '',
                    playgroundConfig: {
                        playgrounds: [],
                    },
                };
            } else {
                pipelinesUpdate = {
                    ...project.pipelines,
                    open: true,
                    items: [
                        ...(project.pipelines.items || []),
                        {
                            type: 'rule',
                            ruleId: res.data._id,
                            id: uuid(),
                        },
                    ],
                };
            }

            // update project pipelines JSON with new rule
            await mutateAsync({
                projectId: projectId,
                playground: undefined,
                pipeline: pipelinesUpdate,
            });

            return res.data;
        },
    });
}

export default useCreatePipelineRule;
