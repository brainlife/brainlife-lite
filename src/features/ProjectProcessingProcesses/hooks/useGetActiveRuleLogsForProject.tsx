/* eslint-disable react-hooks/exhaustive-deps -- the memo depends on summaries of `queries` (length, flags), because listing the useQueries result itself changes identity every render and loops infinitely */
import axiosInstance from '@/axios.config';
import { ruleQueries } from '@/hooks/ruleQueries';
import { IRuleLog } from '@/hooks/useGetRuleLog';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

function useGetActiveRuleLogsForProject(projectId: string | undefined) {
    const { data, isLoading, isError } = useQuery(ruleQueries.projects.id(projectId, true));

    const queries = useQueries({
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
    });

    return useMemo(() => {
        return {
            data: queries.map((query) => query.data?.data),
            isLoading: queries.some((query) => query.isLoading),
            isError: queries.some((query) => query.isError),
            rules: data,
        };
        // putting queries in the dependencies array will cause a infinite loop
    }, [
        queries.length,
        queries.every((q) => q.dataUpdatedAt),
        queries.some((q) => q.isLoading),
        queries.some((q) => q.isError),
        data,
    ]);
}

export default useGetActiveRuleLogsForProject;
