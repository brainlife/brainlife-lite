import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { instanceQueries } from './instanceQueries';
import useCreateInstance from './useCreateInstance';

function useGetOrCreateAnalysisInstance(groupId: number | undefined) {
    const queryClient = useQueryClient();

    const { data: instance, isLoading: getInstanceIsLoading } = useQuery(
        instanceQueries.detail({ find: { group_id: groupId, name: 'ga-launchers' } })
    );
    const { mutateAsync: createInstance, data: createdInstance, isPending } = useCreateInstance();

    useEffect(() => {
        if (getInstanceIsLoading) return;

        if (instance) {
            queryClient.setQueryData(
                instanceQueries.detail({ find: { group_id: groupId, name: 'ga-launchers' } }).queryKey,
                instance
            );
            return;
        }

        createInstance({ groupId: groupId, name: 'ga-launchers' });
    }, [instance, getInstanceIsLoading, createInstance, groupId, queryClient]);

    return { data: instance || createdInstance, isLoading: getInstanceIsLoading || isPending };
}

export default useGetOrCreateAnalysisInstance;
