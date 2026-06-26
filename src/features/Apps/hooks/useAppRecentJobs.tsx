import { taskQueries } from '@/hooks/taskQueries';
import { useQuery } from '@tanstack/react-query';

function useAppRecentJobs(github: string | undefined) {
    const { data: tasks, isLoading, isError } = useQuery(taskQueries.recentByService(github));

    return {
        tasks,
        isLoading,
        isError,
    };
}

export default useAppRecentJobs;
