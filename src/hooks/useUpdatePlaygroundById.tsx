import axiosInstance from '@/axios.config';
import {
    IProjectPipeline,
    IProjectPipelineGroup,
    IProjectPipelinePlayground,
    IProjectPipelinePlaygroundGroup,
    IProjectPipelinePlaygroundItem,
} from '@/models/Pipeline.model';
import { IProject } from '@/models/Project.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

export function removeUnwantedFields(playground: IProjectPipelinePlayground) {
    (playground.playgroundItems || []).forEach((item) => {
        if (item.type === 'rule') {
            delete (item as IProjectPipelinePlaygroundItem).instance;
        }
    });
    return playground;
}

function useUpdatePlaygroundById(pipeline: IProjectPipeline, playground: IProjectPipelinePlayground) {
    if (!pipeline.items) throw new Error('no pipeline items');
    const foundPlaygroundToUpdateIndex = (pipeline.playgroundConfig?.playgrounds || []).findIndex(
        (existingPlayground) => existingPlayground._id === playground._id
    );
    if (foundPlaygroundToUpdateIndex < 0) throw new Error('did not find pipeline to update');

    const updatedPlaygrounds = [...(pipeline.playgroundConfig?.playgrounds || [])];
    updatedPlaygrounds[foundPlaygroundToUpdateIndex] = playground;
    const updatedPipeline: IProjectPipeline = {
        ...pipeline,
        playgroundConfig: {
            ...pipeline.playgroundConfig,
            playgrounds: updatedPlaygrounds,
        },
    };

    updatedPipeline.items!.forEach((pipelineGroup) => {
        pipelineGroup.items?.forEach((rule) => {
            if (rule.rule) {
                delete rule.rule;
            }
        });
    });

    return updatedPipeline;
}

function useUpdatePipelineGroupById() {
    const queryClient = useQueryClient();
    return useMutation<
        AxiosResponse<{ status: string }>,
        AxiosError,
        { projectId: string; pipelineGroup: IProjectPipelineGroup; pipeline: IProjectPipeline },
        [string]
    >({
        mutationFn: ({ projectId, pipelineGroup, pipeline }) => {
            try {
                const updatedPipeline = useUpdatePlaygroundById(pipeline, pipelineGroup);

                // remove rule and instance property, otherwise it will be saved in the DB.
                // we want rule and instance to always be dynamically queried and added so that it is always up to date
                removeUnwantedFields(updatedPipeline);

                return axiosInstance.put(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}rule/order/${projectId}`,
                    updatedPipeline
                );
            } catch (err) {
                console.error(err);
                throw new Error('error updating pipeline');
            }
        },
        onSuccess: (res, { projectId }) => {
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

export default useUpdatePipelineGroupById;
