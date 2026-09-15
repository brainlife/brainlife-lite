import axiosInstance from '@/axios.config';
import { datasetQueries } from '@/hooks/datasetQueries';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

export interface VirtualDatasetRegistrationResult {
    created: unknown[];
    existing: unknown[];
    count: number;
}

export type VirtualDatasetRegistration =
    | {
          provider: 'dandi' | 'ember';
          project: string;
          dandiset: string;
          version: string;
          assetIds: string[];
          assetDatatypes?: Record<string, string>;
      }
    | {
          provider: 'bossdb';
          project: string;
          collection: string;
          experiment: string;
          channelIds: string[];
      };

export function buildVirtualDatasetRegistrationRequest(input: VirtualDatasetRegistration) {
    if (input.provider === 'bossdb') {
        return {
            endpoint: 'dataset/external/bossdb',
            body: {
                project: input.project,
                collection: input.collection,
                channels: input.channelIds.map((channel) => ({ experiment: input.experiment, channel })),
            },
        };
    }

    return {
        endpoint: `dataset/external/${input.provider}`,
        body: {
            project: input.project,
            dandiset: input.dandiset,
            version: input.version,
            assets: input.assetIds.map((asset_id) => ({
                asset_id,
                ...(input.provider === 'dandi' && input.assetDatatypes?.[asset_id]
                    ? { datatype: input.assetDatatypes[asset_id] }
                    : {}),
            })),
        },
    };
}

function registrationRequest(input: VirtualDatasetRegistration) {
    const request = buildVirtualDatasetRegistrationRequest(input);
    return axiosInstance.post<VirtualDatasetRegistrationResult>(
        `${import.meta.env.VITE_WAREHOUSE_API_URL}${request.endpoint}`,
        request.body
    );
}

export function useRegisterVirtualDatasets() {
    const queryClient = useQueryClient();

    return useMutation<
        VirtualDatasetRegistrationResult,
        AxiosError<{ message?: string; errors?: string[] }>,
        VirtualDatasetRegistration
    >({
        mutationFn: async (input) => (await registrationRequest(input)).data,
        onSettled: (_result, _error, input) => {
            queryClient.removeQueries({ queryKey: datasetQueries.project.id(input.project, undefined).queryKey });
            queryClient.invalidateQueries({
                queryKey: [...datasetQueries.project.root(), 'paginated', input.project],
            });
            queryClient.invalidateQueries({ queryKey: datasetQueries.project.count(input.project).queryKey });
        },
    });
}
