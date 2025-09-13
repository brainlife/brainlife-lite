import axiosInstance from '@/axios.config';
import { IProjectPipeline, IProjectPipelineGroupItem } from '@/models/Pipeline.model';
import { IProject } from '@/models/Project.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import useRemoveJobsFromRule from './useRemoveJobsFromRule';
import useUpdatePipelineGroupById from './useUpdatePipelineGroupById';
import useUpdateRuleById from './useUpdateRuleById';
import { ruleQueries } from './ruleQueries';
import { getProjectByIdHelper, projectQueries } from './projectQueries';

function useDeleteRuleById() {
    const queryClient = useQueryClient();
    const { mutateAsync: updatePipelineGroup } = useUpdatePipelineGroupById();
    const { mutateAsync: updateRule } = useUpdateRuleById();
    const { mutateAsync: removeJobsFromRule } = useRemoveJobsFromRule();
    return useMutation<{ status: string }, AxiosError, { ruleId: string; projectId: string }, [string]>({
        mutationFn: async ({ ruleId, projectId }) => {
            const queryKey = projectQueries.detail(projectId).queryKey;
            let project: IProject | null | undefined = queryClient.getQueryData(queryKey);
            if (!project) {
                project = await getProjectByIdHelper(projectId);
            }
            if (!project) throw new Error('no project found for rule');

            if (project.pipelines) {
                const projectPipelines: IProjectPipeline = {
                    ...project.pipelines,
                    items: (project.pipelines?.items || []).filter(
                        (x) => (x as IProjectPipelineGroupItem)?.ruleId !== ruleId
                    ),
                };
                await updatePipelineGroup({
                    projectId: projectId,
                    playground: undefined,
                    pipeline: projectPipelines,
                });
            }

            await updateRule({
                rule: {
                    _id: ruleId,
                    active: false,
                },
                projectId,
            });

            await removeJobsFromRule(ruleId);

            const res = await axiosInstance.delete(`${import.meta.env.VITE_WAREHOUSE_API_URL}rule/${ruleId}`);
            return res.data;
        },
        onSuccess: (_, { ruleId, projectId }) => {
            const cached = queryClient.getQueryData(ruleQueries.projects.id(projectId).queryKey);
            if (!cached) return;

            const rulesUpdate = [...cached].filter((x) => x._id !== ruleId);
            queryClient.setQueryData(ruleQueries.projects.id(projectId).queryKey, rulesUpdate);
        },
    });
}

export default useDeleteRuleById;
