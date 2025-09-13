import axiosInstance from '@/axios.config';
import { IResource } from '@/models/Resource.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useGetResourceById(resourceId: string | undefined) {
    return useQuery<
        AxiosResponse<{ count: number; resources: IResource[] }>,
        AxiosError,
        IResource | undefined,
        [string, string | undefined]
    >({
        queryKey: ['resources', resourceId],
        queryFn: async () => {
            const res = await axiosInstance.get(`${import.meta.env.VITE_AMARETTI_API_URL}resource`, {
                params: {
                    find: JSON.stringify({ _id: { $eq: resourceId } }),
                    limit: 1,
                    select: 'name config.desc citation',
                },
            });
            return res.data.resources[0] ?? null;
        },
        enabled: !!resourceId,
    });
}

export default useGetResourceById;
