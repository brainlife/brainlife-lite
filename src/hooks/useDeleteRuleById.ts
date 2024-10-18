import axiosInstance from '@/axios.config';
import { IRule } from '@/models/Pipeline.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useDeleteRuleById() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse, AxiosError, { ruleId: string; projectId: string }, [string]>({
        mutationFn: ({ ruleId }) => {
            return axiosInstance.delete(`${import.meta.env.VITE_WAREHOUSE_API_URL}rule/${ruleId}`);
        },
        onSuccess: (res, { ruleId, projectId }) => {
            const rulesQueryData = queryClient.getQueryData(['rules', projectId]) as IRule[];
            if (!rulesQueryData) return;

            const rulesUpdate = [...rulesQueryData].filter((x) => x._id !== ruleId);
            queryClient.setQueryData(['rules', projectId], rulesUpdate);
        },
        mutationKey: ['rules'],
    });
}

export default useDeleteRuleById;
