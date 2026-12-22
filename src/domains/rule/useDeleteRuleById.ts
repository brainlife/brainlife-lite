import axiosInstance from '@/app/axios.config';
import { IProject } from '@/domains/project/Project.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { getProjectByIdHelper, projectQueries } from '@/domains/project/projectQueries';
import { ruleQueries } from './ruleQueries';
import useRemoveJobsFromRule from './useRemoveJobsFromRule';
import { removeRuleFromPipeline } from './useUpdateProjectPipelines.helpers';
import useUpdateProjectPipelines from './useUpdateProjectPipelines';
import useUpdateRuleById from './useUpdateRuleById';

function useDeleteRuleById() {
    const queryClient = useQueryClient();
    const { mutateAsync: updatePipelines } = useUpdateProjectPipelines();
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
                await updatePipelines({
                    projectId,
                    pipeline: removeRuleFromPipeline(project.pipelines, ruleId),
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

            const res = await axiosInstance.delete<{ status: string }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}rule/${ruleId}`
            );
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
