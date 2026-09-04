import axiosInstance from '@/axios.config';
import { IRule } from '@/models/Pipeline.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { ruleQueries } from './ruleQueries';

function useUpdateRuleById() {
    const queryClient = useQueryClient();
    return useMutation<IRule, AxiosError, { rule: Partial<IRule>; projectId: string }, [string]>({
        mutationFn: async ({ rule }) => {
            const res = await axiosInstance.put(`${import.meta.env.VITE_WAREHOUSE_API_URL}rule/${rule._id}`, rule);
            return res.data;
        },
        mutationKey: ['rule'],
        onSuccess: (res, { projectId }) => {
            const cachedRules = queryClient.getQueryData(ruleQueries.projects.id(projectId).queryKey);
            if (cachedRules) {
                const rulesUpdate = [...cachedRules];
                const indexToUpdate = rulesUpdate.findIndex((rule) => rule._id === res._id);
                if (indexToUpdate >= 0) {
                    rulesUpdate[indexToUpdate] = {
                        ...rulesUpdate[indexToUpdate],
                        ...res,
                        app: rulesUpdate[indexToUpdate].app, // we dont want to update the app as we will get an id returned, not a nested object
                    };
                    queryClient.setQueryData(ruleQueries.projects.id(projectId).queryKey, rulesUpdate);
                }
            }

            const cachedrule = queryClient.getQueryData(ruleQueries.detail(res._id).queryKey);
            if (cachedrule) {
                queryClient.setQueryData(ruleQueries.detail(res._id).queryKey, {
                    ...cachedrule,
                    ...res,
                    app: typeof res.app === 'object' && res.app ? res.app : cachedrule.app,
                });
            }
        },
    });
}

export default useUpdateRuleById;
