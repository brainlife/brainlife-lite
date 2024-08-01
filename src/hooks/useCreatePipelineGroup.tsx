import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '@/axios.config';
import { IProjectPipeline } from '@/models/Pipeline.model';
import { v4 as uuid } from 'uuid';
import { removeUnwantedFields } from '@hooks/useUpdatePipelineGroupById';
import useGetProjectById from '@hooks/useGetProjectById';
import { IProject } from '@/models/Project.model';
import useCreateInstance from './useCreateInstance';

function generatePipelineName(pipeline: IProjectPipeline | undefined | null) {
    let name = 'Untitled';
    let index = 1;
    while ((pipeline?.items || []).some((pipelineGroup) => pipelineGroup.name === name)) {
        name = `Untitled (${index++})`;
    }
    return name;
}

function useCreatePipelineGroup(projectId: string | undefined) {
    const { mutateAsync } = useCreateInstance();
    const queryClient = useQueryClient();
    const { data, isLoading, isError } = useGetProjectById(projectId);
    return useMutation<AxiosResponse<{ status: string }>, AxiosError, undefined, undefined>({
        mutationFn: async () => {
            if (data === undefined || isLoading || isError || !data.group_id) throw new Error('no pipeline');

            const newId = uuid();
            const generatedPipelineName = generatePipelineName(data.pipelines);

            let updatedPipeline: IProjectPipeline;
            if (data.pipelines === undefined) {
                // there is no pipeline defined, we need to create one
                updatedPipeline = {
                    items: [],
                    type: 'group',
                    name: '',
                };
            } else {
                updatedPipeline = {
                    ...data.pipelines,
                };
            }

            const newInstance = await mutateAsync({
                description: `Pipeline: ${newId}`, // pipeline id
                groupId: data.group_id,
            });

            removeUnwantedFields(updatedPipeline);
            updatedPipeline.items = [
                {
                    name: generatedPipelineName,
                    items: [],
                    instanceItems: [
                        {
                            instanceId: newInstance.data._id,
                            type: 'instance',
                        },
                    ],
                    id: newId,
                    isDraft: true,
                    create_date: new Date().toISOString(),
                },
                ...(updatedPipeline.items || []),
            ];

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

export default useCreatePipelineGroup;
