import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { IDataset } from '../models/Dataset.model';
import axiosInstance from '../axios.config';

// THIS QUERY YIELDS NESTED DATATYPE OBJECTS
function useGetDatasetForProject(projectId: string | undefined, subjectId: string | undefined) {
    return useQuery<
        AxiosResponse<{ count: number; size: number; datasets: IDataset[] }>,
        AxiosError,
        { count: number; size: number; datasets: IDataset[] }
    >({
        queryKey: ['dataset', projectId, subjectId],
        queryFn: () => {
            const find: { [key: string]: boolean | string } = {
                removed: false,
                project: projectId as string,
            };

            if (subjectId) {
                find['meta.subject'] = subjectId;
            }

            return axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`, {
                params: {
                    find: JSON.stringify(find),
                    limit: 0,
                    select: 'create_date datatype_tags prov task desc size tags meta.subject meta.session meta.run status removed project storage',
                    populate: 'datatype',
                    sort: 'meta.subject meta.session -create_date',
                },
            });
        },
        refetchOnWindowFocus: false,
        select: (data) => data.data,
        refetchOnMount: false,
        enabled: !!projectId,
    });
}

export default useGetDatasetForProject;
