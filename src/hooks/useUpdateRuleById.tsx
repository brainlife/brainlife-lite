import axiosInstance from '@/axios.config';
import { IRule } from '@/models/Pipeline.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useUpdateRuleById() {
    const queryClient = useQueryClient();
    return useMutation<AxiosResponse<IRule>, AxiosError, { rule: Partial<IRule>; projectId: string }, [string]>({
        mutationFn: ({ rule }) => {
            return axiosInstance.put(`${import.meta.env.VITE_WAREHOUSE_API_URL}rule/${rule._id}`, rule);
        },
        mutationKey: ['rule'],
        onSuccess: (res, { projectId }) => {
            const projectRulesQueryData = queryClient.getQueryData(['rules', projectId]) as IRule[];
            if (!projectRulesQueryData) return;

            const rulesUpdate = [...projectRulesQueryData];
            const indexToUpdate = rulesUpdate.findIndex((rule) => rule._id === res.data._id);
            if (indexToUpdate < 0) return;

            console.log({ res });

            rulesUpdate[indexToUpdate] = {
                ...rulesUpdate[indexToUpdate],
                ...res.data,
                app: rulesUpdate[indexToUpdate].app, // we dont want to update the app as we will get an id returned, not a nested object
            };

            queryClient.setQueryData(['rules', projectId], rulesUpdate);
        },
    });
}

export default useUpdateRuleById;
