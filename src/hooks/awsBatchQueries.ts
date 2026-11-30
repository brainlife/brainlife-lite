import { queryOptions } from '@tanstack/react-query';
import axiosInstance from '@/axios.config';
import { IAwsBatchJob } from '@models/AwsBatch.model';
import { ETaskStatus } from '@models/Instance.model';
import { isTaskActive } from './useAwsBatchLogs';
import { isMongoId } from '@/utils/common';

export interface IAwsBatchJobDefinition {
    jobDefinitionName: string;
    jobDefinitionArn: string;
    revision: number;
}

export const awsBatchQueries = {
    // Fetched on demand by the Browse button, so it never loads on its own.
    jobDefinitions: (resourceId: string | undefined) =>
        queryOptions({
            queryKey: ['awsBatchJobDefinitions', resourceId],
            queryFn: async ({ signal }) => {
                if (!isMongoId(resourceId)) {
                    throw new Error('Save the resource before browsing AWS job definitions.');
                }
                const res = await axiosInstance.get<{ definitions?: IAwsBatchJobDefinition[] }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}resource/${resourceId}/batch/job-definitions`,
                    { signal }
                );
                return res.data.definitions ?? [];
            },
            enabled: false,
            retry: false,
        }),
    job: (resourceId: string | undefined, runId: string | undefined, status: ETaskStatus | undefined) =>
        queryOptions({
            queryKey: ['awsBatchJob', resourceId, runId, status],
            queryFn: async ({ signal }) => {
                if (!isMongoId(resourceId) || !runId?.trim()) {
                    throw new Error('AWS job details are unavailable for this task.');
                }
                return (
                    await axiosInstance.get<IAwsBatchJob>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}resource/${resourceId}/batch/job/${runId}`,
                        { signal }
                    )
                ).data;
            },
            enabled: isMongoId(resourceId) && !!runId?.trim(),
            retry: false,
            refetchInterval: (query) =>
                isTaskActive(status) &&
                !query.state.error &&
                !['SUCCEEDED', 'FAILED'].includes(query.state.data?.status || '')
                    ? 10000
                    : false,
        }),
};
