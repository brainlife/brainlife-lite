import axiosInstance from '@/app/axios.config';
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useRemoveJobsFromRule() {
    return useMutation<{ status: string; message: string }, AxiosError, string, [string]>({
        mutationFn: async (ruleId) => {
            const res = await axiosInstance.put<{ status: string; message: string }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}rule/removejobs/${ruleId}`
            );
            return res.data;
        },
        mutationKey: ['rule'],
    });
}

export default useRemoveJobsFromRule;
