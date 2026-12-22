import axiosInstance from '@/app/axios.config';
import { IProv } from '@/domains/dataset/useGetDatasetProvenance';
import { IApp, IAppWithInputOutputDatatypes, IBrainlifeLiteApp } from './App.model';
import { getId } from '@/lib/mongoId';
import plainHttp from '@/lib/plainHttp';
import { queryOptions } from '@tanstack/react-query';

/** One month of runs for an app, from amaretti GET /service/usage */
export interface IAppMonthlyUsage {
    month: string; // YYYY-MM
    runs: number;
    users: number;
}

export interface IAppGithubBranch {
    commit?: {
        sha?: string;
        url?: string;
    };
    name?: string;
    protected?: boolean;
}

export interface IAppGithubBranchesAndTags {
    branches: IAppGithubBranch[];
    tags: { name: string }[];
}

export interface IAppExampleProv extends IProv {
    _prob?: number;
}

export const getAppByIdHelper = async (appId: string | undefined) => {
    if (!appId) return null;
    const res = await axiosInstance.get<{ count: number; apps: IAppWithInputOutputDatatypes[] }>(
        `${import.meta.env.VITE_WAREHOUSE_API_URL}app?`,
        {
            params: {
                find: JSON.stringify({ _id: appId }),
                populate: 'inputs.datatype outputs.datatype',
                limit: 1,
            },
        }
    );
    return res?.data?.apps?.[0] ?? null;
};

const DEFAULT_APP_BRANCH = 'master';

export const appBranchKey = (repo: string | undefined, branch: string | undefined) =>
    `${repo ?? ''}#${branch || DEFAULT_APP_BRANCH}`;

export const appQueries = {
    all: () => ['apps'],
    inputOutputSummaries: () =>
        queryOptions({
            queryKey: [...appQueries.all(), 'input-output-summaries'],
            queryFn: async () => {
                const res = await axiosInstance.get<{
                    count: number;
                    apps: Pick<IApp, 'inputs' | 'outputs' | '_id' | '_canedit'>[];
                }>(`${import.meta.env.VITE_WAREHOUSE_API_URL}app`, {
                    params: {
                        select: 'inputs outputs',
                        limit: 500,
                    },
                });
                return res.data.apps;
            },
        }),
    bidsAppBranches: () =>
        queryOptions({
            queryKey: [...appQueries.all(), 'bids-app-branches'],
            queryFn: async () => {
                const res = await axiosInstance.get<{ apps: Pick<IApp, 'github' | 'github_branch' | 'kind'>[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}app`,
                    {
                        params: {
                            find: JSON.stringify({ kind: 'bids-app', removed: false }),
                            select: 'github github_branch kind',
                            limit: 1000,
                        },
                    }
                );
                return (res.data.apps ?? [])
                    .filter((app) => app.kind === 'bids-app')
                    .map((app) => appBranchKey(app.github, app.github_branch));
            },
            staleTime: 60 * 60 * 1000,
        }),
    list: () =>
        queryOptions({
            queryKey: [...appQueries.all()],
            queryFn: async () => {
                const res = await axiosInstance.get<IApp[]>(`${import.meta.env.VITE_WAREHOUSE_API_URL}app/query`);
                const data: IBrainlifeLiteApp[] = res.data.map((app) => {
                    const tag = app.tags && app.tags.length > 0 ? app.tags[0] : 'Other';
                    return {
                        ...app,
                        appType: tag,
                    };
                });
                return data;
            },
        }),
    mostPopular: (limit = 5) =>
        queryOptions({
            queryKey: [...appQueries.all(), 'most-popular', limit],
            queryFn: async () => {
                const res = await axiosInstance.get<{ count: number; apps: IAppWithInputOutputDatatypes[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}app`,
                    {
                        params: {
                            find: JSON.stringify({
                                deprecated_by: null,
                                removed: { $ne: true },
                            }),
                            sort: '-stats.users',
                            limit,
                            populate: 'inputs.datatype outputs.datatype',
                            select: 'name desc desc_override avatar stats.users deprecated_by removed inputs outputs',
                        },
                    }
                );
                return res.data.apps ?? [];
            },
        }),
    byUserId: (userId: string | undefined) =>
        queryOptions({
            queryKey: [...appQueries.all(), 'byUserId', userId],
            queryFn: async () => {
                const res = await axiosInstance.get<{ count: number; apps: IApp[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}app`,
                    {
                        params: {
                            find: JSON.stringify({
                                admins: userId,
                            }),
                        },
                    }
                );
                return res.data;
            },
            enabled: !!userId,
        }),
    details: () => [...appQueries.all(), 'details'],
    detail: (app: string | IApp | undefined) => {
        const appId = getId(app);
        return queryOptions({
            queryKey: [...appQueries.details(), appId],
            queryFn: async () => getAppByIdHelper(appId),
            enabled: !!appId,
        });
    },
    usage: (service: string | undefined) =>
        queryOptions({
            queryKey: [...appQueries.all(), 'usage', service],
            queryFn: async () => {
                const res = await axiosInstance.get<IAppMonthlyUsage[]>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}service/usage`,
                    { params: { service } }
                );
                return res.data ?? [];
            },
            enabled: !!service,
            staleTime: 60 * 60 * 1000,
        }),
    readme: (app: IApp | undefined) =>
        queryOptions({
            queryKey: [...appQueries.details(), getId(app), 'readme', app?.github, app?.github_branch],
            queryFn: async () => {
                const branch = app?.github_branch || 'master';
                const res = await plainHttp.get<string>(
                    `https://raw.githubusercontent.com/${app?.github}/${branch}/README.md`,
                    { responseType: 'text', validateStatus: () => true }
                );
                return res.status === 200 ? res.data : null;
            },
            enabled: !!app?.github,
        }),
    examples: (appId: string | undefined) =>
        queryOptions({
            queryKey: [...appQueries.details(), appId, 'examples'],
            queryFn: async () => {
                const res = await axiosInstance.get<IAppExampleProv[]>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}app/example/${appId}`
                );
                return res.data ?? [];
            },
            enabled: !!appId,
        }),
    githubBranchesAndTags: (repoName: string | undefined) =>
        queryOptions({
            queryKey: [...appQueries.all(), 'github-branches-and-tags', repoName],
            queryFn: async () => {
                const response = await axiosInstance.get<IAppGithubBranchesAndTags>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}app/info/${repoName}`
                );
                return response.data ?? null;
            },
            enabled: !!repoName,
            retry: false,
        }),
    searchByName: (query: string, ignoreAppId: string | undefined) =>
        queryOptions({
            queryKey: [...appQueries.all(), 'search', query, ignoreAppId],
            queryFn: async () => {
                const res = await axiosInstance.get<{ count: number; apps: IApp[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}app?`,
                    {
                        params: {
                            find: JSON.stringify({
                                name: { $regex: query, $options: 'i' },
                                ...(ignoreAppId ? { _id: { $ne: ignoreAppId } } : {}),
                            }),
                            limit: 50,
                        },
                    }
                );
                return res.data.apps ?? [];
            },
            enabled: query.trim().length >= 1,
        }),
    byIds: {
        root: () => [...appQueries.all(), 'byIds'],
        ids: (appIds: string[], retrieveAll: boolean) =>
            queryOptions({
                queryKey: [...appQueries.byIds.root(), ...appIds],
                queryFn: async () => {
                    const query = retrieveAll ? { limit: 0 } : { find: JSON.stringify({ _id: { $in: appIds } }) };
                    const response = await axiosInstance.get<{ count: number; apps: IApp[] }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}app?`,
                        { params: query }
                    );
                    return response.data;
                },
                enabled: appIds.length > 0 || retrieveAll,
            }),
    },
    byGithubServices: {
        root: () => [...appQueries.all(), 'byGithubServices'],
        services: (githubServices: string[]) =>
            queryOptions({
                queryKey: [...appQueries.byGithubServices.root(), ...githubServices.sort()],
                queryFn: async () => {
                    const response = await axiosInstance.get<{ count: number; apps: IApp[] }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}app?`,
                        {
                            params: { find: JSON.stringify({ github: { $in: githubServices } }) },
                        }
                    );
                    return response.data.apps ?? [];
                },
                enabled: githubServices.length > 0,
            }),
    },
};
