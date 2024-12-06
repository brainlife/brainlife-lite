import axiosInstance from '@/axios.config';
import { ITask } from '@/models/Instance.model';
import { useMutation } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useGetTaskByParams() {
    return useMutation<
        AxiosResponse<{ tasks: ITask[] }>,
        AxiosError,
        { find?: string; sort?: string; limit?: number },
        [string, string | undefined]
    >({
        mutationFn: (params) => {
            return axiosInstance.get(`${import.meta.env.VITE_AMARETTI_API_URL}task`, {
                params: params,
            });
        },
    });
}

export default useGetTaskByParams;
