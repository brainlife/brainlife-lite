import { useMutation, useQuery, useQueryClient, queryOptions } from '@tanstack/react-query';
import { useToast } from '@chakra-ui/react';
import {
    projectConfigApi,
    configToDataset,
    datasetToConfigPayload,
    IProjectConfig,
    ProjectConfigUpsertRequest,
} from '@/services/projectConfig.service';
import { IProjectDataset } from '@/models/Project.model';

export const projectConfigQueryKeys = {
    all: ['projectconfig'] as const,
    list: (projectId: string) => ['projectconfig', 'list', projectId] as const,
};

/**
 * Query options for the persisted DANDI/BossDB configs of a project.
 *
 * The `select` step transforms the backend records back into the
 * `IProjectDataset[]` shape consumed by the existing browser components
 * so the rest of the UI doesn't need to know about the new schema.
 */
export const projectConfigQueries = {
    list: (projectId: string | undefined) =>
        queryOptions({
            queryKey: projectId ? projectConfigQueryKeys.list(projectId) : ['projectconfig', 'list', 'noop'],
            queryFn: async () => {
                if (!projectId) return [] as IProjectConfig[];
                const result = await projectConfigApi.list(projectId);
                if (result.error) throw new Error(result.error);
                return result.data || [];
            },
            enabled: !!projectId,
            select: (configs: IProjectConfig[]): IProjectDataset[] => configs.map(configToDataset),
        }),
};

/**
 * Hook used by CreateProjectModal: persist each DANDI/BossDB dataset to the
 * backend after a project has been created. Only DANDI/BossDB datasets are
 * accepted — regular brainlife datasets are not handled by this endpoint.
 */
export function useUpsertProjectConfig() {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: async (payload: ProjectConfigUpsertRequest) => {
            const result = await projectConfigApi.upsert(payload);
            if (result.error) throw new Error(result.error);
            return result.data!;
        },
        onSuccess: (saved) => {
            queryClient.invalidateQueries({ queryKey: projectConfigQueryKeys.list(saved.project) });
        },
        onError: (error: Error) => {
            toast({
                title: 'Failed to save dataset config',
                description: error.message,
                status: 'error',
                duration: 5000,
                isClosable: true,
            });
        },
    });
}

/**
 * Convenience: persist an array of `IProjectDataset` for a project. Returns
 * a promise that resolves once every dandi/bossdb config has been written.
 *
 * Used right after project creation to migrate the old "create-then-store-
 * in-localStorage" flow to "create-then-store-server-side".
 */
export async function persistProjectDatasets(
    projectId: string,
    datasets: IProjectDataset[]
): Promise<{ saved: IProjectConfig[]; errors: string[] }> {
    const supported = datasets.filter((d) => d.type === 'dandi' || d.type === 'bossdb');
    const saved: IProjectConfig[] = [];
    const errors: string[] = [];

    // Sequential to keep error reporting simple and to play nice with the
    // backend's per-(project, source, source_dataset_id) unique index.
    for (const ds of supported) {
        const payload = datasetToConfigPayload(projectId, ds);
        const result = await projectConfigApi.upsert(payload);
        if (result.error) errors.push(`${ds.type}/${ds.id}: ${result.error}`);
        else if (result.data) saved.push(result.data);
    }

    return { saved, errors };
}

/**
 * Convenience hook for components that want a flat `IProjectDataset[]` for
 * a project's persisted DANDI/BossDB configs.
 */
export function useProjectDatasetConfigs(projectId: string | undefined) {
    return useQuery(projectConfigQueries.list(projectId));
}
