import axiosInstance from '@/axios.config';
import { IProjectPipeline, IProjectPipelineGroup } from '@/models/Pipeline.model';
import { IProject } from '@/models/Project.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { v4 as uuid } from 'uuid';

export function removeUnwantedFields(pipelineGroup: IProjectPipelineGroup) {
    (pipelineGroup.items || []).forEach((item) => {
        if (item.rule) {
            delete item.rule;
        }
    });
    (pipelineGroup.instanceItems || []).forEach((item) => {
        if (item.instance) {
            delete item.instance;
        }
    });
    return pipelineGroup;
}

function updatePipelineWithNewPipelineGroup(pipeline: IProjectPipeline, pipelineGroup: IProjectPipelineGroup) {
    if (!pipeline.items) throw new Error('no pipeline items');
    const foundPipelineGroupToUpdateIndex = pipeline.items.findIndex((group) => group.id === pipelineGroup.id);
    if (foundPipelineGroupToUpdateIndex < 0) throw new Error('did not find pipeline to update');

    const updatedPipelineGroups = [...pipeline.items];
    updatedPipelineGroups[foundPipelineGroupToUpdateIndex] = pipelineGroup;
    const updatedPipeline: IProjectPipeline = {
        ...pipeline,
        items: updatedPipelineGroups,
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
            pipelineGroup.instanceItems = [
                {
                    type: 'instance',
                    id: uuid(),
                    instanceId: '66a404a97c728520218f9757',
                },
            ];
            try {
                const updatedPipeline = updatePipelineWithNewPipelineGroup(pipeline, pipelineGroup);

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
