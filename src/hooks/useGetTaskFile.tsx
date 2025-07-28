import axiosInstance from '@/axios.config';
import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useGetTaskFile(taskId?: string, fileName?: string) {
    return useQuery<AxiosResponse, AxiosError, any, [string, string | undefined, string | undefined]>({
        queryKey: ['taskfile', taskId, fileName],

        queryFn: () =>
            axiosInstance.get<any>(`${import.meta.env.VITE_AMARETTI_API_URL}task/download/${taskId}/${fileName}?`),
        select: (res) => {
            return res.data;
        },
        enabled: !!taskId && !!fileName,
    });
}

export default useGetTaskFile;
