import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';

export interface IComment {
    _id?: string;
    __v?: number;
    user_id?: string;
    update_date?: string;
    removed?: boolean;
    project?: string; //project ID
    create_date?: string;
    comment?: string;
}

function useGetCommentsByProjectId(projectId: string | undefined) {
    return useQuery<AxiosResponse<IComment[]>, AxiosError, IComment[], [string, string | undefined]>({
        queryKey: ['comments', projectId],
        queryFn: () => {
            return axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}comment/project/${projectId}`);
        },
        enabled: !!projectId,
        select: (data) => data.data,
    });
}

export default useGetCommentsByProjectId;
