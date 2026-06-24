import axiosInstance from '@/axios.config';
import { IProv } from '@/hooks/useGetDatasetProvenance';
import { taskQueries } from '@/hooks/taskQueries';
import { IApp, IBrainlifeLiteApp } from '@/models/App.model';
import { ETaskStatus } from '@/models/Instance.model';
import { getId } from '@/utils/common';
import { queryOptions } from '@tanstack/react-query';

export const fetchAppGithubReadme = async (github: string | undefined, githubBranch: string | undefined) => {
    if (!github) return null;
    const branch = githubBranch || 'master';
    const res = await fetch(`https://raw.githubusercontent.com/${github}/${branch}/README.md`);
    if (res.status !== 200) return null;
    return res.text();
};

export interface IAppExampleProv extends IProv {
    _prob?: number;
}

export const getAppByIdHelper = async (appId: string | undefined, populate = 'inputs.datatype outputs.datatype') => {
    if (!appId) return null;
    const res = await axiosInstance.get<{ count: number; apps: IApp[] }>(
        `${import.meta.env.VITE_WAREHOUSE_API_URL}app?`,
        {
            params: {
                find: JSON.stringify({ _id: appId }),
                populate,
                limit: 1,
            },
        }
    );
    return res?.data?.apps?.[0] ?? null;
};

export const getAppByIdForEditHelper = async (appId: string | undefined) =>
    getAppByIdHelper(appId, 'inputs.datatype outputs.datatype deprecated_by');

export const appQueries = {
    all: () => ['apps'],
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
    details: () => [...appQueries.all(), 'details'],
    detail: (app: string | IApp | undefined) => {
        const appId = getId(app);
        return queryOptions({
            queryKey: [...appQueries.details(), appId],
            queryFn: async () => getAppByIdHelper(appId),
            enabled: !!appId,
        });
    },
    editDetail: (appId: string | undefined) =>
        queryOptions({
            queryKey: [...appQueries.details(), appId, 'edit'],
            queryFn: async () => getAppByIdForEditHelper(appId),
            enabled: !!appId,
        }),
    readme: (app: IApp | undefined) =>
        queryOptions({
            queryKey: [...appQueries.details(), getId(app), 'readme', app?.github, app?.github_branch],
            queryFn: async () => fetchAppGithubReadme(app?.github, app?.github_branch),
            enabled: !!app?.github,
        }),
    recentTasks: (appId: string | undefined) =>
        taskQueries.filter(
            {
                find: {
                    'config._app': appId,
                    status: { $ne: ETaskStatus.REMOVED },
                },
                sort: '-request_date',
                limit: 10,
            },
            !!appId
        ),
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
};
