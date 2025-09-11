import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '@/axios.config';
import { IPublication } from '@models/Publication.model';

function useGetPublicationsByProjectId(projectId: string | undefined) {
    return useQuery<
        AxiosResponse<{
            count: number;
            pubs: IPublication[];
        }>,
        AxiosError,
        { count: number; pubs: IPublication[] },
        [string, string | undefined]
    >({
        queryKey: ['publications', projectId],
        queryFn: async () => {
            const res = await axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}pub`, {
                params: {
                    find: JSON.stringify({ project: projectId }),
                    populate: 'project',
                },
            });
            return res.data;
        },
        enabled: !!projectId,
    });
}
export default useGetPublicationsByProjectId;
