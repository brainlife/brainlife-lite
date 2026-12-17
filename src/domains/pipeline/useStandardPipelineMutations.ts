import { useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/app/axios.config';
import { ruleQueries } from '@/domains/rule/ruleQueries';
import { IStandardPipeline, IStandardStep, standardPipelineUrl } from './standardPipelineQueries';

export interface StandardPipelineInput {
    name: string;
    description?: string;
    rules: IStandardStep[];
    resource_id?: string;
}

/** Create, change, pause, resume or remove a standard pipeline; retry a step's failed tasks. */
export function useStandardPipelineMutations(organizationId: string) {
    const queryClient = useQueryClient();
    const refresh = () =>
        Promise.all([
            queryClient.invalidateQueries({ queryKey: ['standardPipeline', 'list', organizationId] }),
            queryClient.invalidateQueries({ queryKey: ['organization', 'summary', organizationId] }),
        ]);
    const create = useMutation({
        mutationFn: async (input: StandardPipelineInput) =>
            (
                await axiosInstance.post<IStandardPipeline>(standardPipelineUrl('pipeline/standard'), {
                    ...input,
                    organization: organizationId,
                })
            ).data,
        onSuccess: refresh,
    });
    const update = useMutation({
        mutationFn: async ({ id, ...change }: Partial<StandardPipelineInput> & { id: string; active?: boolean }) =>
            (await axiosInstance.put<IStandardPipeline>(standardPipelineUrl(`pipeline/standard/${id}`), change)).data,
        onSuccess: refresh,
    });
    const remove = useMutation({
        mutationFn: async (id: string) => axiosInstance.delete(standardPipelineUrl(`pipeline/standard/${id}`)),
        onSuccess: refresh,
    });
    const retry = useMutation({
        mutationFn: async ({ id, step }: { id: string; step: string }) =>
            (
                await axiosInstance.post<{ retried: number }>(standardPipelineUrl(`pipeline/standard/${id}/retry`), {
                    step,
                })
            ).data,
        onSuccess: refresh,
    });
    return { create, update, remove, retry };
}

/** A project admin pauses or resumes, in their project, the standard pipeline a copy belongs to. */
export function useStandardPipelinePause() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ ruleId, action }: { ruleId: string; action: 'pause' | 'resume' }) =>
            axiosInstance.put(standardPipelineUrl(`rule/${ruleId}/${action}`)),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ruleQueries.all() }),
    });
}
