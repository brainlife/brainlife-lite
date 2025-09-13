import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import axiosInstance from '@/axios.config';
import { IResource } from '@models/Resource.model';

function useGetResourcesByIds(resourceIds: string[] | undefined) {
    return useQuery<
        { count: number; resources: IResource[] },
        AxiosError,
        { count: number; resources: IResource[] },
        string[]
    >({
        queryKey: ['resources', ...(resourceIds || [])],
        queryFn: async () => {
            const res = await axiosInstance.get<{ count: number; resources: IResource[] }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}resource`,
                {
                    params: {
                        find: JSON.stringify({ _id: { $in: resourceIds } }),
                        select: 'name config.desc citation',
                    },
                }
            );
            return res.data;
        },
        enabled: resourceIds && resourceIds.length > 0,
    });
}

export default useGetResourcesByIds;
