import axiosInstance from '@/axios.config';
import { IApp } from '@/domains/app/App.model';
import { IRule, IRuleWithPopulatedAppAndInputOutputDatatypes } from '@/models/Pipeline.model';
import { queryOptions } from '@tanstack/react-query';

export type RuleWithApp = Omit<IRule, 'app'> & { app?: IApp };

export const ruleQueries = {
    all: () => ['rules'],
    projects: {
        root: () => [...ruleQueries.all(), 'projectId'],
        id: (projectId: string | undefined, activeOnly?: boolean) => {
            return queryOptions({
                queryKey: [...ruleQueries.projects.root(), activeOnly, projectId],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ count: number; rules: RuleWithApp[] }>(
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
        ids: (projectIds: string[], activeOnly?: boolean, timePeriodSinceISOString?: string) =>
            queryOptions({
                queryKey: [...ruleQueries.projects.root(), activeOnly, ...projectIds],
                queryFn: async () => {
                    const params = {
                        find: JSON.stringify({
                            project: { $in: projectIds },
                            active: activeOnly ? { $ne: false } : undefined,
                            removed: activeOnly ? { $ne: true } : undefined,
                            update_date: timePeriodSinceISOString ? { $gte: timePeriodSinceISOString } : undefined,
                        }),
                        populate: 'app',
                        sort: 'create_date',
                        limit: 1000,
                    };

                    const res = await axiosInstance.get<{ count: number; rules: IRule[] }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}rule`,
                        { params: params }
                    );
                    return res?.data?.rules ?? [];
                },
                enabled: projectIds.length > 0,
            }),
    },
    details: () => [...ruleQueries.all(), 'details'],
    detail: (ruleId: string | undefined) => {
        return queryOptions({
            queryKey: [...ruleQueries.details(), ruleId],
            queryFn: async () => {
                const res = await axiosInstance.get<{
                    count: number;
                    rules: IRuleWithPopulatedAppAndInputOutputDatatypes[];
                }>(`${import.meta.env.VITE_WAREHOUSE_API_URL}rule`, {
                    params: {
                        find: JSON.stringify({ _id: ruleId }),
                        populate: 'app',
                        limit: 1,
                    },
                });

                return res.data.rules?.[0] ?? null;
            },
            refetchOnMount: false,
            enabled: !!ruleId,
        });
    },
    by: {
        root: () => [...ruleQueries.all(), 'byIds'],
        ids: (ruleIds: string[]) =>
            queryOptions({
                queryKey: [...ruleQueries.by.root(), ...ruleIds],
                queryFn: async () => {
                    const res = await axiosInstance.get<{
                        count: number;
                        rules: IRuleWithPopulatedAppAndInputOutputDatatypes[];
                    }>(`${import.meta.env.VITE_WAREHOUSE_API_URL}rule`, {
                        params: {
                            find: JSON.stringify({ _id: { $in: ruleIds } }),
                            populate: 'app',
                            limit: 0,
                        },
                    });
                    return res.data.rules ?? [];
                },
                enabled: ruleIds.length > 0,
                refetchOnMount: false,
            }),
    },
};
