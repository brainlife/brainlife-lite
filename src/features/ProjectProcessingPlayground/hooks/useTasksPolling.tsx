import { IInstanceAndTasks } from '@/features/ProjectProcessingPipeline/hooks/useGetInstancesAndTasksFromGroupId';
import { getInstanceAndTasksHelper } from '@/hooks/instanceTasksCompositeQueries';
import { useEffect, useState } from 'react';

function useTasksPolling(instanceId: string | undefined) {
    const [instancesTasks, setInstancesTasks] = useState<IInstanceAndTasks[]>([]);
    useEffect(() => {
        const interval = setInterval(async () => {
            if (!instanceId) return;
            const res = await getInstanceAndTasksHelper(instanceId);
            if (!res) return;
            setInstancesTasks([res]);
            console.log('polling!');
        }, 30000); // every 30 seconds
        return () => clearInterval(interval);
    }, [instanceId]);

    return instancesTasks;
}

export default useTasksPolling;
