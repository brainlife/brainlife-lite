import axiosInstance from '@/axios.config';
import { IDataType, IDatatypeVisualizerOption } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { IProject } from '@/models/Project.model';
import { keepPreviousData, queryOptions } from '@tanstack/react-query';

export type ProjectDatasetsPageParams = {
    skip: number;
    limit: number;
    sort?: string;
};

export type IDatatypeWithUIs = Omit<IDataType, 'uis'> & { uis: IDatatypeVisualizerOption[] };

/** Dataset with datatype.uis populated. */
export type IDatasetWithDatatypeAndUIs = Omit<IDataset, 'datatype'> & { datatype: IDatatypeWithUIs };

/**
 * Dataset returned by `datasetQueries.detail`.
 * Populates: datatype (+ uis), project, and storage_config.project (name).
 */
export type IDatasetDetail = Omit<IDatasetWithDatatypeAndUIs, 'project'> & {
    project: IProject;
};

/** Project dataset list row: datatype is an id string (no populate). */
export type IDatasetLite = Omit<IDataset, 'datatype'> & { datatype: string };

const PROJECT_DATASETS_POPULATE_WITH_DATATYPE_AND_UIs = [
    {
        path: 'datatype',
        populate: {
            path: 'uis',
            model: 'UIs',
        },
    },
];

const PROJECT_DATASETS_SELECT =
    'create_date datatype datatype_tags prov task desc size tags meta.subject meta.session meta.run status removed project storage storage_config.provider';

const PROJECT_DATASETS_SORT = 'meta.subject meta.session -create_date';

function buildProjectDatasetsFind(projectId: string, subjectId: string | undefined) {
    const find: { [key: string]: boolean | string } = {
        removed: false,
        project: projectId,
    };
    if (subjectId) {
        find['meta.subject'] = subjectId;
    }
    return find;
}

export const datasetQueries = {
    all: () => ['datasets'],
    details: () => [...datasetQueries.all(), 'details'],
    detail: (datasetId: string | undefined) =>
        queryOptions({
            queryKey: [...datasetQueries.details(), datasetId],
            queryFn: async (): Promise<IDatasetDetail | null> => {
                const datasetReq = await axiosInstance.get<{ counts: number; datasets: IDatasetDetail[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset?`,
                    {
                        params: {
                            find: JSON.stringify({ _id: datasetId }),
                            populate: JSON.stringify([
                                ...PROJECT_DATASETS_POPULATE_WITH_DATATYPE_AND_UIs,
                                { path: 'project' },
                                { path: 'storage_config.project', model: 'Projects', select: 'name' },
                            ]),
                            limit: 1,
                        },
                    }
                );

                return datasetReq.data.datasets?.[0] ?? null;
            },
            enabled: !!datasetId,
        }),
    project: {
        root: () => [...datasetQueries.all(), 'project'],
        /** Fetches all project datasets (`limit: 0`). Prefer `paginated` for large projects. */
        id: (projectId: string | undefined, subjectId: string | undefined) =>
            queryOptions({
                queryKey: [...datasetQueries.project.root(), projectId, subjectId],
                queryFn: async () => {
                    const res = await axiosInstance.get<{
                        count: number;
                        size: number;
                        datasets: IDatasetWithDatatypeAndUIs[];
                    }>(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`, {
                        params: {
                            find: JSON.stringify(buildProjectDatasetsFind(projectId as string, subjectId)),
                            populate: JSON.stringify(PROJECT_DATASETS_POPULATE_WITH_DATATYPE_AND_UIs),
                            select: PROJECT_DATASETS_SELECT,
                            limit: 0,
                            sort: PROJECT_DATASETS_SORT,
                        },
                    });

                    return res.data ?? null;
                },
                refetchOnWindowFocus: false,
                refetchOnMount: false,
                enabled: !!projectId,
            }),
        paginated: (
            projectId: string | undefined,
            subjectId: string | undefined,
            { skip, limit, sort = PROJECT_DATASETS_SORT }: ProjectDatasetsPageParams
        ) =>
            queryOptions({
                queryKey: [...datasetQueries.project.root(), 'paginated', projectId, subjectId, { skip, limit, sort }],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ count: number; size: number; datasets: IDatasetLite[] }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`,
                        {
                            params: {
                                find: JSON.stringify(buildProjectDatasetsFind(projectId as string, subjectId)),
                                select: PROJECT_DATASETS_SELECT,
                                skip,
                                limit,
                                sort,
                            },
                        }
                    );

                    return res.data ?? { datasets: [], count: 0, size: 0 };
                },
                placeholderData: keepPreviousData,
                refetchOnWindowFocus: false,
                enabled: !!projectId,
            }),
        /** Lightweight count/size metadata only */
        count: (projectId: string | undefined) =>
            queryOptions({
                queryKey: [...datasetQueries.project.root(), 'count', projectId],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ count: number; size: number }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`,
                        {
                            params: {
                                find: JSON.stringify(buildProjectDatasetsFind(projectId as string, undefined)),
                                limit: 1,
                                select: '_id',
                            },
                        }
                    );

                    return { count: res.data.count ?? 0, size: res.data.size ?? 0 };
                },
                refetchOnWindowFocus: false,
                enabled: !!projectId,
            }),
    },
};
