import axiosInstance from '@/axios.config';
import { ITask } from '@/models/Instance.model';
import { useQuery } from '@tanstack/react-query';

function useGetSecondaryTasksFromInstanceId(appTask: ITask) {
    return useQuery({
        queryKey: ['instance', appTask.instance_id, 'app', appTask._id, 'secondary-tasks'],
        queryFn: async () => {
            const res = await axiosInstance.get<{ tasks: ITask[] }>(`${import.meta.env.VITE_AMARETTI_API_URL}task`, {
                params: {
                    find: JSON.stringify({
                        instance_id: appTask.instance_id,
                        $or: [
                            { follow_task_id: appTask._id }, // get validators
                            { 'deps_config.task': appTask._id }, // get archive tasks
                        ],
                    }),
                },
            });
            return res.data.tasks;
        },
    });
}

export default useGetSecondaryTasksFromInstanceId;
