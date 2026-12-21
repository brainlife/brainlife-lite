import { useQuery, useQueryClient } from '@tanstack/react-query';
import { instanceQueries } from '@/domains/instance/instanceQueries';
import useCreateInstance from '@/domains/instance/useCreateInstance';

const ANALYSIS_INSTANCE_NAME = 'ga-launchers';

function useGetOrCreateAnalysisInstance(groupId: number | undefined) {
    const queryClient = useQueryClient();
    const { mutateAsync: createInstance } = useCreateInstance();

    return useQuery({
        queryKey: [...instanceQueries.details(), ANALYSIS_INSTANCE_NAME, groupId, 'getOrCreate'],
        enabled: groupId != null,
        queryFn: async () => {
            if (groupId == null) throw new Error('groupId is required');

            const instanceQuery = instanceQueries.detail({
                find: { group_id: groupId, name: ANALYSIS_INSTANCE_NAME },
            });
            const existing = await queryClient.fetchQuery(instanceQuery);
            if (existing) return existing;

            const created = await createInstance({ groupId, name: ANALYSIS_INSTANCE_NAME });
            queryClient.setQueryData(instanceQuery.queryKey, created);
            return created;
        },
    });
}

export default useGetOrCreateAnalysisInstance;
