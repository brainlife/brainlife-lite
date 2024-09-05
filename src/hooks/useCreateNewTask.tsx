import axiosInstance from '@/axios.config';
import { ITask } from '@/models/Instance.model';
import { useMutation } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useCreateTask() {
    return useMutation<AxiosResponse<{ message: string; task: ITask }>, AxiosError, ITask, undefined>({
        mutationFn: (task) => {
            return axiosInstance.post<{ message: string; task: ITask }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}task`,
                task
            );
        },
    });
}

export default useCreateTask;
