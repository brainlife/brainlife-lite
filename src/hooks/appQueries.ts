import axiosInstance from '@/axios.config';
import { IApp, IBrainlifeLiteApp } from '@/models/App.model';
import { getId } from '@/utils/common';
import { queryOptions } from '@tanstack/react-query';

export const getAppByIdHelper = async (appId: string | undefined) => {
    if (!appId) return null;
    const res = await axiosInstance.get<{ count: number; apps: IApp[] }>(
        `${import.meta.env.VITE_WAREHOUSE_API_URL}app?`,
        {
            params: {
                find: JSON.stringify({ _id: appId }),
                populate: `inputs.datatype outputs.datatype`,
                limit: 1,
            },
        }
    );
    return res?.data?.apps?.[0] ?? null;
};

export const appQueries = {
    all: () => ['apps'],
    list: () =>
        queryOptions({
            queryKey: [...appQueries.all()],
            queryFn: async () => {
                const res = await axiosInstance.get<IApp[]>(`${import.meta.env.VITE_WAREHOUSE_API_URL}app/query`);
                const data: IBrainlifeLiteApp[] = res.data.map((app) => {
                    const tag = app.tags && app.tags.length > 0 ? app.tags[0] : 'Other';
                    return {
                        ...app,
                        appType: tag,
                    };
                });
                return data;
            },
        }),
    details: () => [...appQueries.all(), 'details'],
    detail: (app: string | IApp | undefined) => {
        const appId = getId(app);
        return queryOptions({
            queryKey: [...appQueries.details(), appId],
            queryFn: async () => getAppByIdHelper(appId),
            enabled: !!appId,
        });
    },
};
