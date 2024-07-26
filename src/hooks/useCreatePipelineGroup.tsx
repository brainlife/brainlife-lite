import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '@/axios.config';
import useGetPipelinesByProjectId from './useGetPipelinesByProjectId';
import { IProjectPipeline } from '@/models/Pipeline.model';
import { v4 as uuid } from 'uuid';

function generatePipelineName(pipeline: IProjectPipeline) {
    let name = 'Untitled';
    let index = 1;
    while (pipeline.items!.some((pipelineGroup) => pipelineGroup.name === name)) {
        name = `Untitled (${index++})`;
    }
    return name;
}

function useCreatePipelineGroup(projectId: string | undefined) {
    const queryClient = useQueryClient();
    const { data, isLoading, isError } = useGetPipelinesByProjectId(projectId);
    return useMutation<AxiosResponse<{ status: string }>, AxiosError, undefined, undefined>({
        mutationFn: () => {
            if (!data || isLoading || isError) throw new Error('no pipeline');

            const newId = uuid();
            const generatedPipelineName = generatePipelineName(data);

            const updatedPipeline: IProjectPipeline = {
                ...data,
                items: [
                    { name: generatedPipelineName, items: [], instanceItems: [], id: newId, isDraft: true },
                    ...(data.items || []),
                ],
            };

            // remove rule property, otherwise it will be saved in the DB.
            // we want rule to always be dynamically queried and added so that it is always up to date
            updatedPipeline.items!.forEach((pipelineGroup) => {
                pipelineGroup.items!.forEach((rule) => {
                    if (rule.rule) {
                        delete rule.rule;
                    }
                });
            });

            return axiosInstance.put(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}rule/order/${projectId}`,
                updatedPipeline
            );
        },
        onSuccess: (res) => {
            // this is what was the dat body that sent to the server
            const updatedPipeline = JSON.parse(res.config.data as string) as IProjectPipeline;
            queryClient.setQueryData(['rules', projectId], updatedPipeline);
        },
    });
}

export default useCreatePipelineGroup;
