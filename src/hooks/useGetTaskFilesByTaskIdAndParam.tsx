import axiosInstance from '@/axios.config';
import { useQuery } from '@tanstack/react-query';
import axios, { AxiosError, AxiosResponse } from 'axios';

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
    return useQuery<
        AxiosResponse<{ files: ITaskFile[] }>,
        AxiosError,
        ITaskFile[],
        [string, string | undefined, string | undefined]
    >({
        queryKey: ['taskls', taskId, path],
        queryFn: () =>
            axiosInstance.get<{ files: ITaskFile[] }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}task/ls/${taskId}?p=${path}`
            ),
        select: (res) => {
            if (axios.isAxiosError(res)) {
                if (res.response?.data?.message) {
                    throw new Error(res.response.data.message);
                } else {
                    throw new Error(res.message);
                }
            } else {
                return [...(res.data.files || [])].sort((a, b) => {
                    if (a.attrs?.mtime === b.attrs?.mtime) {
                        return (a.filename || '').localeCompare(b.filename || '');
                    }
                    return (a.attrs.mtime || 0) - (b.attrs?.mtime || 0);
                });
            }
        },
        enabled: !!taskId,
    });
}

export default useGetTaskFilesByTaskIdAndParam;
