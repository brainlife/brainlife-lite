import axiosInstance from '@/axios.config';
import { useMutation } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useRemoveJobsFromRule() {
    return useMutation<AxiosResponse<{ status: string; message: string }>, AxiosError, string, [string]>({
        mutationFn: (ruleId) => {
            return axiosInstance.put<{ status: string; message: string }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}rule/removejobs/${ruleId}`
            );
        },
        mutationKey: ['rule'],
    });
}

export default useRemoveJobsFromRule;
