import { queryOptions } from '@tanstack/react-query';
import axiosInstance from '@/axios.config';
import { IAwsBatchJob } from '@models/AwsBatch.model';
import { ETaskStatus } from '@models/Instance.model';
import { isTaskActive } from './useAwsBatchLogs';

export const awsBatchQueries = {
    job: (resourceId: string | undefined, runId: string | undefined, status: ETaskStatus | undefined) =>
        queryOptions({
            queryKey: ['awsBatchJob', resourceId, runId, status],
            queryFn: async ({ signal }) =>
                (
                    await axiosInstance.get<IAwsBatchJob>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}resource/${resourceId}/batch/job/${runId}`,
                        { signal }
                    )
                ).data,
            enabled: !!resourceId && !!runId,
            retry: false,
            refetchInterval: (query) =>
                isTaskActive(status) &&
                !query.state.error &&
                !['SUCCEEDED', 'FAILED'].includes(query.state.data?.status || '')
                    ? 10000
                    : false,
        }),
};
