import axiosInstance from '@/axios.config';
import { IProjectPipeline, IProjectPipelineRule } from '@models/Pipeline.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import useGetProjectById from './useGetProjectById';

function useGetPipelinesByProjectId(projectId: string | undefined) {
    const { data: project, isLoading } = useGetProjectById(projectId);

    return useQuery<
        IProjectPipeline | undefined,
        AxiosError,
        IProjectPipeline | undefined,
        ['rules', string | undefined]
    >({
        queryKey: ['rules', projectId],
        queryFn: async () => {
            const projectPipeline = project?.pipelines;
            if (!projectPipeline) return undefined;
            const pipelineRules = await axiosInstance.get<{ rules: IProjectPipelineRule[]; count: number }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}rule`,
                {
                    params: {
                        find: JSON.stringify({ project: projectId, removed: false }),
                        populate: 'app',
                        sort: 'create_date',
                        limit: 500,
                    },
                }
            );

            // map the app rules within a project
            (projectPipeline.items || []).forEach((projectPipelineGroup) => {
                (projectPipelineGroup.items || []).forEach((appRule) => {
                    const correspondingRule = pipelineRules.data.rules.find((rule) => rule._id === appRule.ruleId);
                    if (correspondingRule) {
                        appRule.rule = { ...correspondingRule };
                    }
                });
            });

            return projectPipeline;
        },
        enabled: !!projectId && !isLoading,
    });
}

export default useGetPipelinesByProjectId;
