import axiosInstance from '@/axios.config';
import { IProjectPipeline, IProjectPipelineGroupItem, IRule } from '@/models/Pipeline.model';
import { IProject } from '@/models/Project.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import useUpdatePipelineGroupById from './useUpdatePipelineGroupById';
import useUpdateRuleById from './useUpdateRuleById';
import useRemoveJobsFromRule from './useRemoveJobsFromRule';

function useDeleteRuleById() {
    const queryClient = useQueryClient();
    const { mutateAsync: updatePipelineGroup } = useUpdatePipelineGroupById();
    const { mutateAsync: updateRule } = useUpdateRuleById();
    const { mutateAsync: removeJobsFromRule } = useRemoveJobsFromRule();
    return useMutation<AxiosResponse, AxiosError, { ruleId: string; projectId: string }, [string]>({
        mutationFn: async ({ ruleId, projectId }) => {
            let project = queryClient.getQueryData(['project', projectId]) as IProject;
            if (!project) {
                project = (
                    await axiosInstance.get<{ count: number; projects: IProject[] }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}project`,
                        {
                            params: {
                                find: JSON.stringify({ _id: projectId }),
                                populate: 'stats.apps.app',
                            },
                        }
                    )
                ).data.projects[0];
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

            return axiosInstance.delete(`${import.meta.env.VITE_WAREHOUSE_API_URL}rule/${ruleId}`);
        },
        onSuccess: (res, { ruleId, projectId }) => {
            const rulesQueryData = queryClient.getQueryData(['rules', projectId]) as IRule[];
            if (!rulesQueryData) return;

            const rulesUpdate = [...rulesQueryData].filter((x) => x._id !== ruleId);
            queryClient.setQueryData(['rules', projectId], rulesUpdate);
        },
        mutationKey: ['rules'],
    });
}

export default useDeleteRuleById;
