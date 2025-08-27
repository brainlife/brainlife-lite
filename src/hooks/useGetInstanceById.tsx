import axiosInstance from '@/axios.config';
import { IInstance } from '@/models/Instance.model';
import { useQuery } from '@tanstack/react-query';

function useGetInstanceById(instanceId: string) {
    return useQuery({
        queryKey: ['instance', instanceId],
        queryFn: async () => {
            const res = await axiosInstance.get<{ instances: IInstance[] }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
                {
                    params: {
                        find: JSON.stringify({ _id: instanceId }),
                        limit: 1,
                    },
                }
            );

            return res.data.instances[0];
        },
        enabled: !!instanceId,
    });
}

export default useGetInstanceById;
