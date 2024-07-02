import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { ITask } from '../models/Analysis.model';
import axiosInstance from '../axios.config';

function useGetTaskById(taskId: string | undefined) {
    return useQuery<AxiosResponse<ITask>, AxiosError, ITask, [string, string | undefined]>({
        queryKey: ['task', taskId],
        queryFn: () => {
            return axiosInstance.get(`${import.meta.env.VITE_AMARETTI_API_URL}task/${taskId}`);
        },
        enabled: !!taskId,
        select: (data) => data.data,
    });
}

export default useGetTaskById;
