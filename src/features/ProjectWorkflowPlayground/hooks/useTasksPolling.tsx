import {
    getInstancesAndTasksFromGroupIdHelper,
    IInstanceAndTasks,
} from '@/features/ProjectWorkflowPipeline/hooks/useGetInstancesAndTasksFromGroupId';
import { useEffect, useState } from 'react';

function useTasksPolling(groupId: number | undefined) {
    const [instancesTasks, setInstancesTasks] = useState<IInstanceAndTasks[]>([]);
    useEffect(() => {
        const interval = setInterval(async () => {
            if (!groupId) return;
            const res = await getInstancesAndTasksFromGroupIdHelper(groupId, 'playground');
            setInstancesTasks(res);
        }, 15000); // every 15 seconds
        return () => clearInterval(interval);
    }, [groupId]);

    return instancesTasks;
}

export default useTasksPolling;
