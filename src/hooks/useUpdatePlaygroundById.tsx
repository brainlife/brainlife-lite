import axiosInstance from '@/axios.config';
import {
    IProjectPipeline,
    IProjectPipelineGroup,
    IProjectPipelineGroupItem,
    IProjectPipelinePlayground,
    IProjectPipelinePlaygroundGroup,
    IProjectPipelinePlaygroundItem,
} from '@/models/Pipeline.model';
import { IProject } from '@/models/Project.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

// the client hydrates the rule and instance property. We do not want this saved
// to the BE, so we remove it before saving
export function removeUnwantedFields(pipeline: IProjectPipeline) {
    (pipeline.items || []).forEach((item) => {
        if (item.type === 'rule') {
            delete (item as IProjectPipelineGroupItem).rule;
        } else {
            ((item as IProjectPipelineGroup).items || []).forEach((item) => {
                delete item.rule;
            });
        }
    });

    (pipeline.playgroundConfig?.playgrounds || []).forEach((playground) => {
        if (playground.instance) delete playground.instance;
        (playground.playgroundItems || []).forEach((playgroundItem) => {
            if (playgroundItem.type === 'task') {
                delete (playgroundItem as IProjectPipelinePlaygroundItem).task;
            } else {
                ((playgroundItem as IProjectPipelinePlaygroundGroup).items || []).forEach((item) => {
                    delete item.task;
                });
            }
        });
    });
    return pipeline;
}

function updatePlaygroundHelper(pipeline: IProjectPipeline, playground: IProjectPipelinePlayground) {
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

    removeUnwantedFields(updatedPipeline);
    return updatedPipeline;
}

function useUpdatePipelineGroupById() {
    const queryClient = useQueryClient();
    return useMutation<
        AxiosResponse<{ status: string }>,
        AxiosError,
        { projectId: string; playground: IProjectPipelinePlayground; pipeline: IProjectPipeline },
        [string]
    >({
        mutationFn: ({ projectId, playground: pipelineGroup, pipeline }) => {
            try {
                const updatedPipeline = updatePlaygroundHelper(pipeline, pipelineGroup);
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
