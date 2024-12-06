import axiosInstance from '@/axios.config';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

export interface ITaskFile {
    attrs: {
        atime?: number;
        gid?: number;
        group?: any | null;
        mode?: number;
        mode_string?: string;
        mtime?: number;
        owner?: string | null;
        size?: number;
        uid?: number;
    };
    directory?: boolean;
    filename?: string;
    link?: boolean;
    _raw?: string;
}

function useGetTaskFilesByTaskIdAndParam(taskId?: string, path?: string) {
    return useQuery<ITaskFile[], AxiosError, ITaskFile[], [string, string | undefined, string | undefined]>({
        queryKey: ['taskls', taskId, path],
        queryFn: async () => {
            const res = await axiosInstance.get<{ files: ITaskFile[] }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}task/ls/${taskId}?p=${path}`
            );
            const files = [...res.data.files].sort((a, b) => {
                if (a.attrs?.mtime === b.attrs?.mtime) {
                    return (a.filename || '').localeCompare(b.filename || '');
                }
                return (a.attrs.mtime || 0) - (b.attrs?.mtime || 0);
            });
            return files;
        },
        enabled: !!taskId,
    });
}

export default useGetTaskFilesByTaskIdAndParam;
