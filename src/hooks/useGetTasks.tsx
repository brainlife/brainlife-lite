import { useQuery, useQueryClient } from '@tanstack/react-query';
import { IQueryFilters, taskQueries } from './taskQueries';
import { useEffect } from 'react';

function useGetTasks(filters: IQueryFilters) {
    const queryClient = useQueryClient();

    const query = useQuery(taskQueries.filter(filters));

    useEffect(() => {
        if (!query?.data) return;

        query.data.forEach((task) => {
            if (!task._id) return;
            queryClient.setQueryData(taskQueries.detail(task._id).queryKey, task);
        });
    }, [query, queryClient]);

    return query;
}

export default useGetTasks;
