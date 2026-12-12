import axiosInstance from '@/app/axios.config';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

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
    return useQuery<IComment[], AxiosError, IComment[], [string, string | undefined]>({
        queryKey: ['comments', projectId],
        queryFn: async () => {
            const res = await axiosInstance.get(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}comment/project/${projectId}`
            );
            return res.data;
        },
    });
}

export default useGetCommentsByProjectId;
