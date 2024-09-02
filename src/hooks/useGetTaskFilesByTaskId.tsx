import axiosInstance from '@/axios.config';
import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
function useGetTaskFilesByTaskId(taskId?: string) {
    return useQuery<AxiosResponse<string[]>, AxiosError, string[], [string, string | undefined]>({
        queryKey: ['taskls', taskId],
        queryFn: () => {
            return axiosInstance.get<string[]>(`${import.meta.env.VITE_AMARETTI_API_URL}task/ls/${taskId}`);
        },
        enabled: !!taskId,
    });
}

export default useGetTaskFilesByTaskId;
