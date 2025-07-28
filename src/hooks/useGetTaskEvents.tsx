import axiosInstance from '@/axios.config';
import { ETaskStatus } from '@/models/Instance.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

export interface ITaskEvent {
    date: string;
    service: string;
    service_branch: string;
    status: ETaskStatus;
    status_msg: string;
    task_id: string;
    user_id: string;
    __v: number;
    _group_id: string;
    _id: string;
}

function useGetTaskEvents(taskId: string | undefined) {
    return useQuery<
        AxiosResponse<{
            taskevents: ITaskEvent[];
        }>,
        AxiosError,
        ITaskEvent[],
        [string, string | undefined]
    >({
        queryKey: ['taskEvents', taskId],
        queryFn: () => {
            return axiosInstance.get(`${import.meta.env.VITE_AMARETTI_API_URL}taskevent/${taskId}`);
        },
        enabled: !!taskId,
        select: (data) => {
            return data?.data?.taskevents || [];
        },
    });
}

export default useGetTaskEvents;
