import axiosInstance from '@/app/axios.config';
import { ruleQueries } from '@/domains/rule/ruleQueries';
import { IRuleLog } from '@/domains/rule/useGetRuleLog';
import { useQueries, useQuery } from '@tanstack/react-query';

function useGetActiveRuleLogsForProject(projectId: string | undefined) {
    const { data, isLoading, isError } = useQuery(ruleQueries.projects.id(projectId, true));

    const {
        data: logs,
        isLoading: isLogsLoading,
        isError: isLogsError,
    } = useQueries({
        queries: (data ?? [])
            .filter((rule) => rule.active && !rule.removed)
            .map((rule) => {
                return {
                    queryKey: ['ruleLog', rule._id],
                    queryFn: () =>
                        axiosInstance.get<IRuleLog>(`${import.meta.env.VITE_WAREHOUSE_API_URL}rule/log/${rule._id}`),
                    enabled: !!rule._id && !isLoading && !isError,
                };
            }),
        combine: (results) => ({
            data: results.map((query) => query.data?.data),
            isLoading: results.some((query) => query.isLoading),
            isError: results.some((query) => query.isError),
        }),
    });

    return { data: logs, isLoading: isLogsLoading, isError: isLogsError, rules: data };
}

export default useGetActiveRuleLogsForProject;
