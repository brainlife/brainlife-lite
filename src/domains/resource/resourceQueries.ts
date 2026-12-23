import axiosInstance from '@/app/axios.config';
import { ITask } from '@/domains/instance/Instance.model';
import { IResource } from './Resource.model';
import { queryOptions } from '@tanstack/react-query';

export interface ComputeEnvironment {
    name: string;
    arn: string;
    computeResources: { maxvCpus?: number } | null;
}

export interface IResourceBestResponse {
    nomatch?: boolean;
    resource?: IResource;
    considered: IResource[];
}

const sortConsideredResources = (data: IResourceBestResponse): IResourceBestResponse => ({
    ...data,
    considered: [...(data.considered ?? [])].sort((a, b) => (b.score ?? 0) - (a.score ?? 0)),
});

export type IResourceTask = Pick<
    ITask,
    | 'create_date'
    | 'finish_date'
    | 'request_date'
    | 'service'
    | 'start_date'
    | 'status'
    | 'status_msg'
    | 'user_id'
    | '_group_id'
    | '_id'
>;

export const resourceQueries = {
    all: () => ['resources'],
    // this get all resources gids such that the user contains their gid OR the user is the owner or admin
    list: () =>
        queryOptions({
            queryKey: [...resourceQueries.all()],
            queryFn: async () => {
                const res = await axiosInstance.get<{ count: number; resources: IResource[] }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}resource`,
                    {
                        params: {
                            find: JSON.stringify({
                                status: { $ne: 'removed' },
                            }),
                            select: 'resource_id config.desc config.maxtask name citation status status_msg lastok_date active gids stats avatar organization user_id admins',
                        },
                    }
                );
                return res.data;
            },
        }),
    // an organization's resources, as the classic organization page's Resources tab asked amaretti for them;
    // amaretti still filters them to the ones the viewer can see
    byOrganization: (organizationId: string | undefined) =>
        queryOptions({
            queryKey: [...resourceQueries.all(), 'organization', organizationId],
            queryFn: async () => {
                const res = await axiosInstance.get<{ count: number; resources: IResource[] }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}resource`,
                    {
                        params: {
                            find: JSON.stringify({ organization: organizationId, status: { $ne: 'removed' } }),
                            select: 'resource_id config.desc config.maxtask name citation status status_msg lastok_date active gids stats avatar',
                        },
                    }
                );
                return res.data.resources ?? [];
            },
            enabled: !!organizationId,
        }),
    resource: {
        root: () => [...resourceQueries.all(), 'resource'],
        byId: (resourceId: string | undefined) =>
            queryOptions({
                queryKey: [...resourceQueries.resource.root(), resourceId],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ count: number; resources: IResource[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}resource`,
                        {
                            params: {
                                find: JSON.stringify({ _id: { $eq: resourceId } }),
                                limit: 1,
                            },
                        }
                    );
                    return res.data?.resources?.[0] ?? null;
                },
                enabled: !!resourceId,
            }),
        byIds: (resourceIds: string[]) =>
            queryOptions({
                queryKey: [...resourceQueries.resource.root(), ...resourceIds],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ count: number; resources: IResource[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}resource`,
                        {
                            params: {
                                find: JSON.stringify({ _id: { $in: resourceIds } }),
                                limit: 0,
                                select: 'name config.desc citation',
                            },
                        }
                    );
                    return res.data;
                },
                enabled: resourceIds.length > 0,
            }),
        // Resources already enabled for a project (legacy: find by gids + not removed)
        byProjectGroupId: (groupId: number | undefined) =>
            queryOptions({
                queryKey: [...resourceQueries.resource.root(), 'byProjectGroupId', groupId],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ count: number; resources: IResource[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}resource`,
                        {
                            params: {
                                find: JSON.stringify({
                                    gids: groupId,
                                    status: { $ne: 'removed' },
                                }),
                                select: 'name active status avatar gids user_id admins',
                            },
                        }
                    );
                    return res.data;
                },
                enabled: groupId !== undefined && groupId !== null,
            }),
    },
    group: {
        root: () => [...resourceQueries.all(), 'group'],
        byId: (groupId: string | undefined, githubRepo: string | undefined) =>
            queryOptions({
                queryKey: [...resourceQueries.group.root(), groupId, githubRepo],
                queryFn: async () => {
                    const res = await axiosInstance.get<IResourceBestResponse>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}resource/best`,
                        {
                            params: {
                                gids: ['1', groupId],
                                service: githubRepo,
                            },
                        }
                    );
                    return sortConsideredResources(res.data);
                },
                enabled: !!groupId && !!githubRepo,
            }),
    },
    bestForService: (service: string | undefined, userGids: number[] | undefined) => {
        const gids = [1, ...(userGids ?? [])];
        return queryOptions({
            queryKey: [...resourceQueries.all(), 'best', service, ...gids],
            queryFn: async () => {
                const res = await axiosInstance.get<IResourceBestResponse>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}resource/best`,
                    {
                        params: {
                            gids,
                            service,
                        },
                    }
                );
                return sortConsideredResources(res.data);
            },
            enabled: !!service,
        });
    },
    tasks: {
        root: () => [...resourceQueries.all(), 'tasks'],
        byResourceId: (resourceId: string | undefined) =>
            queryOptions({
                queryKey: [...resourceQueries.tasks.root(), resourceId],
                queryFn: async () => {
                    const res = await axiosInstance.get<{
                        recent: IResourceTask[];
                        running: IResourceTask[];
                    }>(`${import.meta.env.VITE_AMARETTI_API_URL}resource/tasks/${resourceId}`);
                    return res.data;
                },
                enabled: !!resourceId,
            }),
    },
    batchCapacity: (resource: Pick<IResource, '_id' | 'resource_type' | 'aws_config'>) =>
        queryOptions({
            queryKey: ['resources', resource._id, 'batch-capacity', resource.aws_config?.batch_queue],
            queryFn: async ({ signal }) =>
                (
                    await axiosInstance.get<{ environments: ComputeEnvironment[] }>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}resource/${resource._id}/batch/compute-environment`,
                        { signal }
                    )
                ).data,
            enabled: resource.resource_type === 'aws_batch' && !!resource._id,
            staleTime: 30000,
            refetchInterval: 60000,
            retry: false,
        }),
};
