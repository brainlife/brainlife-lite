import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';
import { IResource } from '../models/Resource.model';

function useGetResourcesByIds(resourceIds: string[] | undefined) {
    return useQuery<
        AxiosResponse<{ count: number; resources: IResource[] }>,
        AxiosError,
        { count: number; resources: IResource[] },
        string[]
    >({
        queryKey: ['resources', ...(resourceIds || [])],
        queryFn: () => {
            return axiosInstance.get(`${import.meta.env.VITE_AMARETTI_API_URL}resource`, {
                params: {
                    find: JSON.stringify({ _id: { $in: resourceIds } }),
                    select: 'name config.desc citation',
                },
            });
        },
        enabled: resourceIds && resourceIds.length > 0,
        select: (data) => data.data,
    });
}

export default useGetResourcesByIds;
