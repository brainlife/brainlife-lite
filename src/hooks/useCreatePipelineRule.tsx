import axiosInstance from '@/axios.config';
import { IRule } from '@/models/Pipeline.model';
import { useMutation } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useCreatePipelineRule() {
    return useMutation<AxiosResponse<IRule>, AxiosError, IRule, undefined>({
        mutationFn: (rule) => {
            return axiosInstance.post<IRule>(`${import.meta.env.VITE_WAREHOUSE_API_URL}rule`, rule);
        },
    });
}

export default useCreatePipelineRule;
