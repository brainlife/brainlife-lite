import axiosInstance from '@/axios.config';
import { IApp, IBrainlifeLiteApp } from '@/models/App.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useGetAppsByIds(ids: string[] | undefined) {
    return useQuery<IBrainlifeLiteApp[], AxiosError, IBrainlifeLiteApp[], string[]>({
        queryKey: ['apps', ...(ids || [])],
        queryFn: async () => {
            const response = await axiosInstance.get<{ apps: IApp[]; count: number }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}app`,
                {
                    params: {
                        find: JSON.stringify({ _id: { $in: ids } }),
                    },
                }
            ); // inputs and outputs are populated

            response.data.apps = response.data.apps.map((app) => {
                const tag = app.tags && app.tags.length > 0 ? app.tags[0] : 'Other';
                return {
                    ...app,
                    appType: tag,
                };
            });
            return response.data.apps as IBrainlifeLiteApp[];
        },
        enabled: !!ids && ids.length > 0,
    });
}

export default useGetAppsByIds;
