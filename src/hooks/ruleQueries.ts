import axiosInstance from '@/axios.config';
import { IRule } from '@/models/Pipeline.model';
import { queryOptions } from '@tanstack/react-query';

export const ruleQueries = {
    all: () => ['rules'],
    projects: {
        root: () => [...ruleQueries.all(), 'projectId'],
        id: (projectId: string | undefined, activeOnly?: boolean) => {
            return queryOptions({
                queryKey: [...ruleQueries.projects.root(), projectId, activeOnly],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ count: number; rules: IRule[] }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}rule`,
                        {
                            params: {
                                find: JSON.stringify({
                                    project: projectId,
                                    active: activeOnly ? { $ne: false } : undefined,
                                    removed: activeOnly ? { $ne: true } : undefined,
                                }),
                                populate: 'app',
                                sort: 'create_date',
                                limit: 1000,
                            },
                        }
                    );

                    return res?.data?.rules ?? [];
                },
                enabled: !!projectId,
            });
        },
    },
    details: () => [...ruleQueries.all(), 'details'],
    detail: (ruleId: string | undefined) => {
        return queryOptions({
            queryKey: [...ruleQueries.details(), ruleId],
            queryFn: async () => {
                const res = await axiosInstance.get<{ count: number; rules: IRule[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}rule`,
                    {
                        params: {
                            find: JSON.stringify({ _id: ruleId }),
                            populate: 'app',
                            limit: 1,
                        },
                    }
                );

                return res.data.rules?.[0] ?? null;
            },
            enabled: !!ruleId,
        });
    },
};
