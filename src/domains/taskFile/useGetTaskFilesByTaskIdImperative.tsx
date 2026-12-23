import axiosInstance from '@/app/axios.config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, isAxiosError } from 'axios';
import { ITaskFile, taskFileQueries } from './taskFileQueries';

function useGetTaskFilesByTaskIdImperative() {
    const queryClient = useQueryClient();

    return useMutation<ITaskFile[], AxiosError, string, [string, string | undefined]>({
        mutationFn: async (taskId: string) => {
            const res = await axiosInstance.get<{ files: ITaskFile[] }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}task/ls/${taskId}`,
                { timeout: 20000 }
            );

            if (isAxiosError<{ message?: string }>(res)) {
                if (res.response?.data?.message) {
                    throw new Error(res.response.data.message);
                } else {
                    throw new Error(res.message);
                }
            } else {
                return (res?.data?.files ?? [])?.sort((a, b) => {
                    if (a.attrs?.mtime === b.attrs?.mtime) {
                        return (a.filename || '').localeCompare(b.filename || '');
                    }
                    return (a.attrs.mtime || 0) - (b.attrs?.mtime || 0);
                });
            }
        },
        onSuccess: (data, taskId) => {
            queryClient.setQueryData(taskFileQueries.list(taskId, '').queryKey, data);
        },
    });
}

export default useGetTaskFilesByTaskIdImperative;
