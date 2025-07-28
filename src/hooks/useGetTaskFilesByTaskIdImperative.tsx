import axiosInstance from '@/axios.config';
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { ITaskFile } from './useGetTaskFilesByTaskIdAndParam';

function useGetTaskFilesByTaskIdImperative() {
    return useMutation<ITaskFile[], AxiosError, string, [string, string | undefined]>({
        mutationFn: async (taskId: string) => {
            const res = await axiosInstance.get<{ files: ITaskFile[] }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}task/ls/${taskId}`
            );
            const files = [...res.data.files].sort((a, b) => {
                if (a.attrs?.mtime === b.attrs?.mtime) {
                    return (a.filename || '').localeCompare(b.filename || '');
                }
                return (a.attrs.mtime || 0) - (b.attrs?.mtime || 0);
            });
            return files;
        },
    });
}

export default useGetTaskFilesByTaskIdImperative;
