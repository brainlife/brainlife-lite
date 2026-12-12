import axiosInstance from '@/app/axios.config';
import { ITask } from '@/domains/instance/Instance.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { taskQueries } from '@/domains/task/taskQueries';

function useGetStagedTaskByDatasetIdImperative() {
    const queryClient = useQueryClient();

    return useMutation<ITask | null, AxiosError, string, [string, string, string | undefined]>({
        mutationFn: async (datasetId: string) => {
            const res = await axiosInstance.get<{ tasks: ITask[] }>(`${import.meta.env.VITE_AMARETTI_API_URL}task`, {
                params: {
                    find: JSON.stringify({
                        status: { $ne: 'removed' },
                        service: 'brainlife/app-stage',
                        'config._outputs.id': datasetId,
                    }),
                    sort: '-create_date',
                    limit: 1,
                },
            });
            return res?.data?.tasks?.[0] ?? null;
        },
        onSuccess: (data) => {
            if (data !== null) {
                queryClient.setQueryData(taskQueries.detail(data?._id).queryKey, data);
            }
        },
    });
}

export default useGetStagedTaskByDatasetIdImperative;
