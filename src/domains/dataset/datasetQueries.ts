import axiosInstance from '@/app/axios.config';
import { IDataType, IDatatypeVisualizerOption } from '@/domains/datatype/Datatype.model';
import { IProduct } from '@/domains/task/Product.model';
import { IDataset } from './Dataset.model';
import { IProject } from '@/domains/project/Project.model';
import { escapeRegExp } from '@/lib/escapeRegExp';
import { toAPIRequestParams } from '@/lib/apiRequestParams';
import { keepPreviousData, queryOptions } from '@tanstack/react-query';

export type InteractiveDataset = Omit<IDataset, 'datatype'> & {
    datatype?: IDataType | string;
    viz_preview?: { bucket?: string; prefix?: string };
};

export interface CohortSummary {
    counts: Record<string, number>;
    total: number;
}

const INTERACTIVE_DATASET_SELECT = 'project meta datatype datatype_tags storage storage_config viz_preview size tags';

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
    'create_date datatype datatype_tags prov task desc size tags meta.subject meta.session meta.run status removed project storage storage_config';

const PROJECT_DATASETS_SORT = 'meta.subject meta.session -create_date';

export type ProjectDatasetsListFilters = {
    subject?: string;
    session?: string;
    datatype?: string;
    source?: string;
    annotations?: string;
    /** Partial match on subject or session. This is mutually exclusive with subject and session filters. */
    search?: string;
};

function partialMatchFilter(value: string) {
    return { $regex: escapeRegExp(value), $options: 'i' };
}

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

/** Maps data-table filters to a warehouse dataset `find` query. */
export function buildProjectDatasetsListFind(
    projectId: string,
    filters: ProjectDatasetsListFilters = {}
): Record<string, unknown> {
    const find: Record<string, unknown> = {
        removed: false,
        project: projectId,
    };

    const search = filters.search?.trim();
    if (search) {
        const match = partialMatchFilter(search);
        find.$and = [{ $or: [{ 'meta.subject': match }, { 'meta.session': match }] }];
    } else {
        const subject = filters.subject?.trim();
        if (subject) {
            find['meta.subject'] = partialMatchFilter(subject);
        }

        const session = filters.session?.trim();
        if (session) {
            find['meta.session'] = partialMatchFilter(session);
        }
    }

    if (filters.datatype) {
        find.datatype = filters.datatype;
    }

    const source = filters.source?.trim();
    if (source) {
        const match = partialMatchFilter(source);
        find.$or = [{ 'prov.task.name': match }, { desc: match }];
    }

    const annotations = filters.annotations?.trim();
    if (annotations) {
        find.tags = annotations;
    }

    return find;
}

export type MatchingDatasetsCountParams = {
    projectId: string;
    datatypeId: string;
    /** Global subject regex filter (`subject_match`). */
    subjectMatch?: string;
    /** Global session regex filter (`session_match`). */
    sessionMatch?: string;
    /** Subject override for this input (`input_subject`), with or without "sub-". */
    inputSubject?: string;
    /** Exact session override for this input (`input_session`). */
    inputSession?: string;
    /** Annotation / object tags (`input_tags`), supports `!` exclusion. */
    annotationTags?: string[];
    /** App input datatype tags + extra filters, supports `!` exclusion. */
    datatypeTags?: string[];
};

function splitPositiveNegativeTags(tags: string[]) {
    const positive: string[] = [];
    const negative: string[] = [];
    for (const tag of tags) {
        if (tag.startsWith('!')) {
            negative.push(tag.substring(1));
        } else {
            positive.push(tag);
        }
    }
    return { positive, negative };
}

/** Builds the warehouse `find` used by legacy `queryMatchingDatasetsAndGetInputTagsCount`. */
export function buildMatchingDatasetsFind(params: MatchingDatasetsCountParams) {
    const find: Record<string, unknown> = {
        project: params.projectId,
        datatype: params.datatypeId,
        storage: { $exists: true },
        removed: false,
    };

    if (params.subjectMatch) {
        // same conversion as the warehouse rule handler (subjectMatchPattern), so "sub-"
        // in the pattern also matches subjects stored without it
        const pattern = params.subjectMatch.replace(/sub-/gi, (prefix) => `(?:${prefix}|^)`);
        find['meta.subject'] = { $regex: pattern };
    }
    if (params.sessionMatch) {
        find['meta.session'] = { $regex: params.sessionMatch };
    }
    if (params.inputSubject) {
        // meta.subject is stored without "sub-"; datasets saved before that may still have it
        const subject = params.inputSubject.replace(/^sub-/i, '');
        find['meta.subject'] = { $in: [subject, `sub-${subject}`] };
    }
    if (params.inputSession) {
        find['meta.session'] = params.inputSession;
    }

    const tagQuery: Record<string, unknown>[] = [];

    const annotationTags = splitPositiveNegativeTags(params.annotationTags ?? []);
    if (annotationTags.positive.length > 0) {
        tagQuery.push({ tags: { $all: annotationTags.positive } });
    }
    if (annotationTags.negative.length > 0) {
        tagQuery.push({ tags: { $nin: annotationTags.negative } });
    }

    const datatypeTags = splitPositiveNegativeTags(params.datatypeTags ?? []);
    if (datatypeTags.positive.length > 0) {
        tagQuery.push({ datatype_tags: { $all: datatypeTags.positive } });
    }
    if (datatypeTags.negative.length > 0) {
        tagQuery.push({ datatype_tags: { $nin: datatypeTags.negative } });
    }

    if (tagQuery.length > 0) {
        find.$and = tagQuery;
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
    product: (datasetId: string | undefined) =>
        queryOptions({
            queryKey: [...datasetQueries.details(), datasetId, 'product'],
            queryFn: async () => {
                const { data } = await axiosInstance.get<{ product: NonNullable<IProduct['product']> | null }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/product/${datasetId}`
                );
                return data.product ? { product: data.product } : null;
            },
            enabled: !!datasetId,
        }),
    byIds: {
        root: () => [...datasetQueries.all(), 'byIds'],
        ids: (datasetIds: string[]) =>
            queryOptions({
                queryKey: [...datasetQueries.byIds.root(), ...datasetIds],
                queryFn: async (): Promise<IDatasetWithDatatypeAndUIs[]> => {
                    const res = await axiosInstance.get<{
                        count: number;
                        datasets: IDatasetWithDatatypeAndUIs[];
                    }>(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`, {
                        params: {
                            find: JSON.stringify({ _id: { $in: datasetIds } }),
                            populate: JSON.stringify(PROJECT_DATASETS_POPULATE_WITH_DATATYPE_AND_UIs),
                            select: PROJECT_DATASETS_SELECT,
                            limit: 0,
                            sort: PROJECT_DATASETS_SORT,
                        },
                    });

                    return res.data.datasets ?? [];
                },
                refetchOnWindowFocus: false,
                refetchOnMount: false,
                enabled: datasetIds.length > 0,
            }),
    },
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
            filters: ProjectDatasetsListFilters | undefined,
            { skip, limit, sort = PROJECT_DATASETS_SORT }: ProjectDatasetsPageParams
        ) =>
            queryOptions({
                queryKey: [...datasetQueries.project.root(), 'paginated', projectId, filters, { skip, limit, sort }],
                queryFn: async () => {
                    const res = await axiosInstance.get<{ count: number; size: number; datasets: IDatasetLite[] }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`,
                        {
                            params: {
                                find: JSON.stringify(buildProjectDatasetsListFind(projectId as string, filters)),
                                select: PROJECT_DATASETS_SELECT,
                                skip,
                                limit,
                                sort,
                                populate: JSON.stringify([
                                    { path: 'storage_config.project', model: 'Projects', select: 'name' },
                                ]),
                            },
                        }
                    );

                    return res.data ?? { datasets: [], count: 0, size: 0 };
                },
                placeholderData: keepPreviousData,
                refetchOnWindowFocus: false,
                enabled: !!projectId,
            }),
        viewerCompatible: (projectId: string | undefined, datatypeId: string | undefined) =>
            queryOptions({
                queryKey: [...datasetQueries.project.root(), 'viewer-compatible', projectId, datatypeId],
                queryFn: async () => {
                    const res = await axiosInstance.get<{
                        count: number;
                        datasets: IDatasetWithDatatypeAndUIs[];
                    }>(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`, {
                        params: {
                            find: JSON.stringify({
                                removed: false,
                                project: projectId,
                                datatype: datatypeId,
                            }),
                            populate: JSON.stringify(PROJECT_DATASETS_POPULATE_WITH_DATATYPE_AND_UIs),
                            select: PROJECT_DATASETS_SELECT,
                            limit: 50,
                            sort: PROJECT_DATASETS_SORT,
                        },
                    });

                    return res.data.datasets ?? [];
                },
                refetchOnWindowFocus: false,
                enabled: !!projectId && !!datatypeId,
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
                            },
                        }
                    );

                    return { count: res.data.count ?? 0, size: res.data.size ?? 0 };
                },
                refetchOnWindowFocus: false,
                enabled: !!projectId,
            }),
        hasOne: (projectId: string | undefined) =>
            queryOptions({
                queryKey: [...datasetQueries.project.root(), 'hasOne', projectId],
                queryFn: async () => {
                    return axiosInstance.get<{
                        count: number;
                        datasets: Pick<IDataset, '_id' | '_canedit' | 'project'>[];
                    }>(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`, {
                        params: {
                            ...toAPIRequestParams({
                                find: buildProjectDatasetsFind(projectId as string, undefined),
                                limit: 1,
                            }),
                            select: 'project', // the backend hands unless we add the project field to the select...should probably fix that at some point
                        },
                    });
                },
                select: (data) => data.data.datasets.length > 0,
                refetchOnWindowFocus: false,
                enabled: !!projectId,
            }),
        distinct: (projectId: string | undefined, field: string) =>
            queryOptions({
                queryKey: [...datasetQueries.project.root(), 'distinct', projectId, field],
                queryFn: async () => {
                    const res = await axiosInstance.get<Array<string | number | null>>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/distinct`,
                        {
                            params: {
                                find: JSON.stringify(buildProjectDatasetsFind(projectId as string, undefined)),
                                distinct: field,
                            },
                        }
                    );

                    return (res.data ?? [])
                        .map((value) => (value == null ? '' : String(value).trim()))
                        .filter((value) => value.length > 0);
                },
                refetchOnWindowFocus: false,
                enabled: !!projectId,
            }),
    },
    /**
     * Count datasets matching an app-input selection (tags, subject/session filters).
     * Uses `limit: 1` so only the count is returned from the API.
     */
    matchingCount: (params: MatchingDatasetsCountParams | undefined) =>
        queryOptions({
            queryKey: [...datasetQueries.all(), 'matchingCount', params],
            queryFn: async () => {
                if (!params) return 0;
                const res = await axiosInstance.get<{ count: number }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`,
                    {
                        params: {
                            find: JSON.stringify(buildMatchingDatasetsFind(params)),
                            limit: 1,
                        },
                    }
                );
                return res.data.count ?? 0;
            },
            placeholderData: keepPreviousData,
            refetchOnWindowFocus: false,
            enabled: !!params?.projectId && !!params?.datatypeId,
        }),
    subjectDatasets: (projectId: string, subject: string) =>
        queryOptions({
            queryKey: ['combo-datasets', projectId, subject],
            queryFn: async ({ signal }) => {
                const datasets: IDataset[] = [];
                let count = Infinity;
                while (datasets.length < count) {
                    const { data } = await axiosInstance.get<{ datasets: IDataset[]; count: number }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`,
                        {
                            signal,
                            params: {
                                find: JSON.stringify({ project: projectId, removed: false, 'meta.subject': subject }),
                                populate: JSON.stringify([{ path: 'datatype' }]),
                                select: '_id datatype tags datatype_tags desc meta status storage storage_config project removed',
                                sort: '_id',
                                limit: 100,
                                skip: datasets.length,
                            },
                        }
                    );
                    if (!data.datasets.length) break;
                    datasets.push(...data.datasets);
                    count = data.count;
                }
                return datasets;
            },
            enabled: !!subject,
        }),
    /** Files a combined viewer can open from one dataset; `null` when its storage has no file list. */
    viewerFiles: (projectId: string, dataset: Pick<IDataset, '_id' | 'storage'>) =>
        queryOptions({
            queryKey: ['combo-file-inventory', projectId, dataset._id, dataset.storage],
            queryFn: async ({ signal }) => {
                if (!['s3fs', 's3fs-embargo', 'copy'].includes(dataset.storage || '')) return null;
                const { data } = await axiosInstance.get<{ files: { name: string; size?: number }[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/${encodeURIComponent(dataset._id!)}/mrview-files`,
                    { signal, params: { projectId } }
                );
                return data.files;
            },
        }),
    cohortSummary: (projectId: string | undefined) =>
        queryOptions({
            queryKey: ['pub2-cohort-summary', projectId],
            queryFn: async () => {
                const response = await axiosInstance.get<CohortSummary>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/cohort-summary`,
                    { params: { project: projectId } }
                );
                return response.data;
            },
            enabled: !!projectId,
            staleTime: 5 * 60 * 1000,
            retry: false,
        }),
    /** Up to 500 stored datasets in a project, with datatype populated, for picking interactive visualizations. */
    interactiveDatasets: (projectId: string | undefined) =>
        queryOptions({
            queryKey: ['pub2-interactive-datasets', projectId, 'available'],
            queryFn: async () => {
                const response = await axiosInstance.get<{ datasets?: InteractiveDataset[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`,
                    {
                        params: {
                            find: JSON.stringify({ project: projectId, status: 'stored', removed: false }),
                            select: INTERACTIVE_DATASET_SELECT,
                            populate: 'datatype',
                            sort: 'meta.subject meta.session',
                            limit: 500,
                        },
                    }
                );
                return response.data.datasets || [];
            },
            enabled: !!projectId,
            staleTime: 5 * 60 * 1000,
        }),
    interactiveDatasetsByIds: (datasetIds: string[]) =>
        queryOptions({
            queryKey: ['pub2-interactive-datasets', 'saved', datasetIds],
            queryFn: async () => {
                const response = await axiosInstance.get<{ datasets?: InteractiveDataset[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`,
                    {
                        params: {
                            find: JSON.stringify({ _id: { $in: datasetIds } }),
                            select: INTERACTIVE_DATASET_SELECT,
                            populate: 'datatype',
                            limit: datasetIds.length,
                        },
                    }
                );
                return response.data.datasets || [];
            },
            enabled: datasetIds.length > 0,
            staleTime: 5 * 60 * 1000,
        }),
};
