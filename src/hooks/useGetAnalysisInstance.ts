import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import axiosInstance from '@/axios.config';
import { IInstance } from '@models/Instance.model';

function useGetAnalysisInstance(groupId: number | undefined) {
    return useQuery<IInstance, AxiosError, IInstance, [string, number | undefined, string, string]>({
        queryKey: ['group', groupId, 'instance', 'ga-launchers'],
        queryFn: async () => {
            const instanceArgs = {
                group_id: groupId,
                name: 'ga-launchers',
            };

            const instanceRes = await axiosInstance.get<{ instances: IInstance[] }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                {
                    params: {
                        find: JSON.stringify(instanceArgs),
                    },
                }
            );

            let instance: IInstance;
            if (instanceRes.data.instances.length >= 1) {
                instance = instanceRes.data.instances[0];
            } else {
                const createdInstance = await axiosInstance.post<IInstance>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                    instanceArgs
                );
                instance = createdInstance.data;
            }
            return instance;
        },
        enabled: !!groupId,
    });
}

export default useGetAnalysisInstance;
