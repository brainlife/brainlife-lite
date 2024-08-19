import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { IProjectPipeline } from '@models/Pipeline.model';
import axiosInstance from '@/axios.config';
import useGetProjectById from './useGetProjectById';
import { IProject } from '@/models/Project.model';
import useDeleteInstance from './useDeleteInstance';
import { removeUnwantedFields } from './useUpdatePlaygroundById';

export enum PIPELINE_ERRORS {
    NOT_EMPTY = 'pipeline group is not empty',
}

function useDeletePlayground(projectId: string | undefined) {
    const queryClient = useQueryClient();
    const { data, isLoading, isError } = useGetProjectById(projectId);
    const { mutateAsync } = useDeleteInstance();
    return useMutation<AxiosResponse<{ status: string }>, AxiosError, string, undefined>({
        mutationFn: async (playgroundId: string) => {
            if (!data?.pipelines?.playgroundConfig?.playgrounds || isLoading || isError) throw new Error('no pipeline');
            const thisPlayground = data.pipelines.playgroundConfig.playgrounds.find(
                (playground) => playground._id === playgroundId
            );
            if (!thisPlayground) throw new Error('no pipeline group found');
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

            return axiosInstance.put(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}rule/order/${projectId}`,
                updatedPipeline
            );
        },
        onSuccess: (res) => {
            // this is the data body that was sent to the server during the update request.
            // if this is successful, then it's safe to update our data with that request
            const updatedPipeline = JSON.parse(res.config.data as string) as IProjectPipeline;

            const projectInCache = queryClient.getQueryData(['project', projectId]) as AxiosResponse<{
                count: number;
                projects: IProject[];
            }>;
            if (!projectInCache) return;
            const updatedProject: AxiosResponse<{ count: number; projects: IProject[] }> = {
                ...projectInCache,
                data: {
                    count: 1,
                    projects: [
                        {
                            ...projectInCache.data.projects[0],
                            pipelines: updatedPipeline,
                        },
                    ],
                },
            };
            queryClient.setQueryData(['project', projectId], updatedProject);
        },
    });
}

export default useDeletePlayground;
