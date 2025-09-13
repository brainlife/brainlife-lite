import { queryOptions } from '@tanstack/react-query';
import axiosInstance from '@/axios.config';
import axios from 'axios';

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
    port?: number; // container.json
    token?: string; // container.json
}

export const taskFileQueries = {
    all: () => ['taskfiles'],
    lists: () => [...taskFileQueries.all(), 'lists'],
    list: (taskId: string | undefined, path: string | undefined) => {
        return queryOptions({
            queryKey: [...taskFileQueries.lists(), taskId, path],
            queryFn: async () => {
                const res = await axiosInstance.get<{ files: ITaskFile[] }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}task/ls/${taskId}?p=${path}`
                );

                if (axios.isAxiosError(res)) {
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
            enabled: !!taskId,
        });
    },
    downloads: () => [...taskFileQueries.all(), 'downloads'],
    download: (taskId: string | undefined, fileName: string | undefined) =>
        queryOptions({
            queryKey: [...taskFileQueries.downloads(), taskId, fileName],
            queryFn: async () => {
                const res = await axiosInstance.get<ITaskFile>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}task/download/${taskId}/${fileName}?`
                );
                return res.data;
            },
            enabled: !!taskId && !!fileName,
        }),
};
