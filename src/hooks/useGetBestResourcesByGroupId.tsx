import axiosInstance from '@/axios.config';
import { IResource } from '@models/Resource.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useGetBestResourcesByGroupId(groupId: string | undefined, githubRepo: string | undefined) {
    return useQuery<
        {
            nomatch: boolean;
            considered: IResource[];
        },
        AxiosError,
        {
            nomatch: boolean;
            considered: IResource[];
        },
        [string, string | undefined, string | undefined]
    >({
        queryKey: ['resources', groupId, githubRepo],
        queryFn: async () => {
            const response = await axiosInstance.get<{
                nomatch: boolean;
                considered: IResource[];
            }>(`${import.meta.env.VITE_AMARETTI_API_URL}resource/best`, {
                params: {
                    gids: ['1', groupId],
                    service: githubRepo,
                },
            });
            response.data.considered.sort((a, b) => ((a.score || 0) > (b.score || 0) ? -1 : 1));
            return response.data;
        },
        enabled: !!groupId && !!githubRepo,
    });
}

export default useGetBestResourcesByGroupId;
