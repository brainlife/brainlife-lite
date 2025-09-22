import axiosInstance from '@/axios.config';
import { ITask } from '@/models/Instance.model';
import { useMutation } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

function useStageData() {
    return useMutation<
        AxiosResponse<{ message: string; task: ITask }>,
        AxiosError,
        { instanceId: string; datasetIds: string[] },
        [string]
    >({
        mutationFn: ({ instanceId, datasetIds }) => {
            return axiosInstance.post<{ message: string; task: ITask }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/stage`,
                {
                    instance_id: instanceId,
                    dataset_ids: datasetIds,
                }
            );
        },
    });
}

export default useStageData;
