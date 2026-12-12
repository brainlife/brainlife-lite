import axiosInstance from '@/axios.config';
import { IRule } from '@/models/Pipeline.model';
import { IProject } from '@/domains/project/Project.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { getProjectByIdHelper, projectQueries } from '@/domains/project/projectQueries';
import { addRuleToPipeline } from './useUpdateProjectPipelines.helpers';
import useUpdateProjectPipelines from './useUpdateProjectPipelines';

function useCreatePipelineRule() {
    const queryClient = useQueryClient();
    const { mutateAsync } = useUpdateProjectPipelines();

    return useMutation<IRule, AxiosError, { rule: IRule; projectId: string }, undefined>({
        mutationFn: async ({ rule, projectId }) => {
            const res = await axiosInstance.post<IRule>(`${import.meta.env.VITE_WAREHOUSE_API_URL}rule`, rule);
            if (!res.data._id) throw new Error('created rule is missing an id');

            let project: IProject | null | undefined = queryClient.getQueryData(
                projectQueries.detail(projectId).queryKey
            );
            if (!project) {
                project = await getProjectByIdHelper(projectId);
            }
            if (!project) throw new Error('no project found for rule');

            await mutateAsync({
                projectId,
                pipeline: addRuleToPipeline(project.pipelines, res.data._id),
            });

            return res.data;
        },
    });
}

export default useCreatePipelineRule;
