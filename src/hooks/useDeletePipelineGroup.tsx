import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { IProjectPipeline } from '@models/Pipeline.model';
import axiosInstance from '@/axios.config';
import useGetProjectById from './useGetProjectById';
import { IProject } from '@/models/Project.model';
import { removeUnwantedFields } from './useUpdatePipelineGroupById';
import useDeleteInstance from './useDeleteInstance';

export enum PIPELINE_ERRORS {
    NOT_EMPTY = 'pipeline group is not empty',
}

function useDeletePipelineGroup(projectId: string | undefined) {
    const queryClient = useQueryClient();
    const { data, isLoading, isError } = useGetProjectById(projectId);
    const { mutateAsync } = useDeleteInstance();
    return useMutation<AxiosResponse<{ status: string }>, AxiosError, string, undefined>({
        mutationFn: async (pipelineGroupId: string) => {
            if (!data?.pipelines?.items || isLoading || isError) throw new Error('no pipeline');
            const thisPipelineGroup = data.pipelines.items.find((item) => item.id === pipelineGroupId);
            if (!thisPipelineGroup) throw new Error('no pipeline group found');
            if (thisPipelineGroup.items!.length > 0) throw new Error(PIPELINE_ERRORS.NOT_EMPTY);

            if (
                thisPipelineGroup.isDraft &&
                thisPipelineGroup.instanceItems &&
                thisPipelineGroup.instanceItems[0] &&
                thisPipelineGroup.instanceItems[0].instanceId
            ) {
                await mutateAsync({ instanceId: thisPipelineGroup.instanceItems![0].instanceId });
            }

            const updatedPipeline: IProjectPipeline = {
                ...data.pipelines,
                items: [...data.pipelines.items.filter((pipelineGroup) => pipelineGroup.id !== pipelineGroupId)],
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

export default useDeletePipelineGroup;
