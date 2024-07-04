import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';

function useGetTaskContainerJSONFile(taskId: string | undefined) {
    return useQuery<
        AxiosResponse<{ port: number; token: string }>,
        AxiosError,
        { port: number; token: string },
        [string, string | undefined, string]
    >({
        queryKey: ['taskfile', taskId, 'container.json'],
        queryFn: () => {
            return axiosInstance.get(`${import.meta.env.VITE_AMARETTI_API_URL}task/download/${taskId}/container.json`);
        },
        enabled: !!taskId,
        select: (data) => data.data,
    });
}

export default useGetTaskContainerJSONFile;
