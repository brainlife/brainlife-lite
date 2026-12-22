import axiosInstance from '@/app/axios.config';
import { ETaskStatus } from './Task.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

interface ITaskEvent {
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
    return useQuery<ITaskEvent[], AxiosError, ITaskEvent[], [string, string | undefined]>({
        queryKey: ['taskEvents', taskId],
        queryFn: async () => {
            const res = await axiosInstance.get<{ taskevents?: ITaskEvent[] }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}taskevent/${taskId}`
            );
            return res.data?.taskevents || [];
        },
        enabled: !!taskId,
    });
}

export default useGetTaskEvents;
