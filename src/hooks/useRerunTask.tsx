import { useMutation } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { ITask } from '../models/Analysis.model';
import axiosInstance from '../axios.config';

function useRerunTask() {
    return useMutation<AxiosResponse<{ message: string; task: ITask }>, AxiosError, string, []>({
        mutationFn: (taskId: string) => {
            return axiosInstance.put(`${import.meta.env.VITE_AMARETTI_API_URL}task/rerun/${taskId}`);
        },
    });
}

export default useRerunTask;
