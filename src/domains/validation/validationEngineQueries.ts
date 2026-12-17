import { queryOptions } from '@tanstack/react-query';
import { engineApi } from './validationEngine';

export const validationEngineQueries = {
    distributions: (userId: string | number | undefined, comparisonKey: string, ids: string[]) =>
        queryOptions({
            queryKey: ['validation-engine', 'distributions', userId, comparisonKey, ids],
            queryFn: ({ signal }) => engineApi.distributions(comparisonKey, ids, signal),
            enabled: !!comparisonKey && !!ids.length,
            retry: false,
            staleTime: 60000,
        }),
};
