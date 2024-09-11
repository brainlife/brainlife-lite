import { useMutation } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '@/axios.config';
import { ITask } from '@/models/Instance.model';

function useStopTask() {
    return useMutation<AxiosResponse<{ message: string; task: ITask }>, AxiosError, string, []>({
        mutationFn: (taskId: string) => {
            return axiosInstance.put(`${import.meta.env.VITE_AMARETTI_API_URL}task/stop/${taskId}`);
        },
    });
}

export default useStopTask;
