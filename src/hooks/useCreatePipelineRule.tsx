import axiosInstance from '@/axios.config';
import { IProjectPipelineRule } from '@/models/Pipeline.model';
import { useMutation } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useCreatePipelineRule() {
    return useMutation<AxiosResponse<IProjectPipelineRule>, AxiosError, IProjectPipelineRule, undefined>({
        mutationFn: (rule) => {
            return axiosInstance.post<IProjectPipelineRule>(`${import.meta.env.VITE_WAREHOUSE_API_URL}rule`, rule);
        },
    });
}

export default useCreatePipelineRule;
