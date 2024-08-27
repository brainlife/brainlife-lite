import axiosInstance from '@/axios.config';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

// NOTE: this does not get datatype tags, this gets all the user generated dataset tags
function useGetDatasetTagsInProjectByProjectId(projectId?: string) {
    return useQuery<string[], AxiosError, string[], [string, string | undefined]>({
        queryKey: ['tags', projectId],
        queryFn: async () => {
            const appRes = await axiosInstance.get<string[]>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/distinct`,
                {
                    params: {
                        find: JSON.stringify({ project: projectId }),
                        distinct: 'tags',
                    },
                }
            );

            return appRes.data;
        },
        enabled: !!projectId,
    });
}

export default useGetDatasetTagsInProjectByProjectId;
