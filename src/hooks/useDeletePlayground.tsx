import axiosInstance from '@/axios.config';
import { IProject } from '@/models/Project.model';
import { IProjectPipeline } from '@models/Pipeline.model';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { projectQueries } from './projectQueries';
import useDeleteInstance from './useDeleteInstance';
import { removeUnwantedFields } from './useUpdatePipelineGroupById';

export enum PIPELINE_ERRORS {
    NOT_EMPTY = 'pipeline group is not empty',
}

function useDeletePlayground(projectId: string | undefined) {
    const queryClient = useQueryClient();
    const { data, isLoading, isError } = useQuery(projectQueries.detail(projectId));
    const { mutateAsync } = useDeleteInstance();
    return useMutation<{ status: string }, AxiosError, string, undefined>({
        mutationFn: async (playgroundId: string) => {
            if (!data?.pipelines?.playgroundConfig?.playgrounds || isLoading || isError) throw new Error('no pipeline');
            const thisPlayground = data.pipelines.playgroundConfig.playgrounds.find(
                (playground) => playground._id === playgroundId
            );
            if (!thisPlayground) throw new Error('no playground found');
            if (thisPlayground.playgroundItems!.length > 0) throw new Error(PIPELINE_ERRORS.NOT_EMPTY);

            if (thisPlayground.instanceId) {
                await mutateAsync({
                    instanceId: thisPlayground.instanceId,
                });
            }

            const updatedPipeline: IProjectPipeline = {
                ...data.pipelines,
                playgroundConfig: {
                    playgrounds: data.pipelines.playgroundConfig.playgrounds.filter(
                        (playground) => playground._id !== playgroundId
                    ),
                },
            };

            removeUnwantedFields(updatedPipeline);

            const res = await axiosInstance.put(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}rule/order/${projectId}`,
                updatedPipeline
            );
            return res.data;
        },
        onSuccess: (_, playgroundId) => {
            // We need to reconstruct the updated pipeline from the current data
            const queryKey = projectQueries.detail(projectId).queryKey;
            const projectInCache = queryClient.getQueryData(queryKey);
            if (!projectInCache?.pipelines?.playgroundConfig?.playgrounds) return;

            const updatedPipeline: IProjectPipeline = {
                ...projectInCache.pipelines,
                playgroundConfig: {
                    playgrounds: projectInCache.pipelines.playgroundConfig.playgrounds.filter(
                        (playground) => playground._id !== playgroundId
                    ),
                },
            };

            const updatedProject: IProject = {
                ...projectInCache,
                pipelines: updatedPipeline,
            };
            queryClient.setQueryData(queryKey, updatedProject);
        },
    });
}

export default useDeletePlayground;
