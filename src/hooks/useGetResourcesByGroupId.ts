import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/axios.config';
import { AxiosError, AxiosResponse } from 'axios';
import { IResource } from '@models/Resource.model';

function useGetResourcesByGroupId(groupId: string | undefined) {
    return useQuery<
        AxiosResponse<{
            count: number;
            resources: IResource[];
        }>,
        AxiosError,
        { count: number; resources: IResource[] },
        [string, string | undefined]
    >({
        queryKey: ['resources', groupId],
        queryFn: async () => {
            const res = await axiosInstance.get(`${import.meta.env.VITE_AMARETTI_API_URL}resource`, {
                params: {
                    find: JSON.stringify({ gids: groupId, status: { $ne: 'removed' } }),
                },
            });
            return res.data;
        },
        enabled: !!groupId,
    });
}

export default useGetResourcesByGroupId;
