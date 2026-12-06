import { queryOptions } from '@tanstack/react-query';
import axios from 'axios';
import axiosInstance from '@/axios.config';
import { retryUnlessRefused } from './tableQueries';

export type DashboardCard = 'tractmeasures' | 'parcstats' | 'conmat' | 'reports';

export interface IDashboardConmatStack {
    labelHash: string;
    /** number of labels (n) */
    labels: number;
    /** original matrix names */
    matrices: string[];
    subjects: number;
}

export interface IDashboardCombo {
    key: string;
    app_id: string;
    app_name: string;
    tags: string[];
    subjects: number;
    /** conmat combos: label-set stacks, most subjects first (absent in older summaries) */
    stacks?: IDashboardConmatStack[];
    /** parcstats combos: the tables the combo has (absent in older summaries) */
    tables?: string[];
}

export interface IDashboardDatatype {
    datatype_id: string;
    name: string;
    card: string | null;
    subjects: number;
}

// summary.json
export interface IDashboardSummary {
    version: number;
    updated: string;
    hasSessions: boolean;
    sessions: string[];
    datatypes: IDashboardDatatype[];
    combos: Partial<Record<DashboardCard, IDashboardCombo[]>>;
    coverage: {
        subjects: string[];
        datatype_ids: string[];
        /** [subject][datatype]: 0 none, 1 has secondary data, 2 has dataset only */
        cells: number[][];
    };
}

// tractmeasures/<combo>/index.json
export interface ITractIndexFile {
    measures: string[];
    tracts: string[];
    /** tract name -> file slug under tracts/ */
    slugs: Record<string, string>;
}

// tractmeasures/<combo>/tracts/<slug>.json
export interface ITractFile {
    tract: string;
    measures: string[];
    /** node positions; empty when the tract has a single value per measure */
    nodes: number[];
    subjects: {
        subject: string;
        session: string | null;
        dataset_id: string;
        /** [measure][node] */
        values: (number | null)[][];
    }[];
}

// tractmeasures/<combo>/summary.json
export interface ITractSummaryFile {
    measures: string[];
    tracts: string[];
    subjects: {
        subject: string;
        session: string | null;
        /** [tract][measure] mean over nodes */
        means: (number | null)[][];
    }[];
}

// parcstats/<combo>/<table>.json
export interface IParcTableFile {
    measures: string[];
    rois: string[];
    subjects: {
        subject: string;
        session: string | null;
        dataset_id: string;
        /** [roi][measure] */
        values: (number | null)[][];
    }[];
}

// conmat/<combo>/<labelHash>/meta.json
export interface IConmatMeta {
    labels: unknown[];
    matrices: string[];
    /** matrix name -> .bin file name */
    files: Record<string, string>;
    /** matrix name -> .median.bin file name */
    medianFiles: Record<string, string>;
    subjects: { subject: string; session: string | null; dataset_id: string }[];
}

// reports/<combo>.json
export interface IReportsFile {
    subjects: {
        subject: string;
        session: string | null;
        dataset_id: string;
        date: string;
        path: string;
    }[];
}

export interface IConmatMedian {
    n: number;
    median: (number | null)[];
}

export interface IConmatEdge {
    subjects: { subject: string; session: string | null; value: number | null }[];
}

const root = (projectId: string) => `${import.meta.env.VITE_WAREHOUSE_API_URL}dashboard/${projectId}`;
const seg = encodeURIComponent;
const conmatPath = (projectId: string, combo: string, labelHash: string, matrixSafe: string) =>
    `${root(projectId)}/conmat/${seg(combo)}/${seg(labelHash)}/${seg(matrixSafe)}`;

async function getFile<T>(projectId: string, path: string, signal?: AbortSignal): Promise<T> {
    const res = await axiosInstance.get<T>(`${root(projectId)}/file/${path}`, { signal });
    return res.data;
}

export const dashboardQueries = {
    summary: (projectId: string) =>
        queryOptions({
            queryKey: ['dashboard', projectId, 'summary'],
            queryFn: async ({ signal }): Promise<IDashboardSummary | null> => {
                try {
                    const res = await axiosInstance.get<IDashboardSummary>(`${root(projectId)}/summary`, { signal });
                    return res.data;
                } catch (err) {
                    if (axios.isAxiosError(err) && err.response?.status === 404) return null;
                    throw err;
                }
            },
            retry: retryUnlessRefused,
        }),
    file: <T>(projectId: string, path: string) =>
        queryOptions({
            queryKey: ['dashboard', projectId, 'file', path],
            queryFn: ({ signal }) => getFile<T>(projectId, path, signal),
        }),
    /** Like `file`, but a 404 resolves to null (the file simply does not exist). */
    optionalFile: <T>(projectId: string, path: string) =>
        queryOptions({
            queryKey: ['dashboard', projectId, 'file', path, 'optional'],
            queryFn: async ({ signal }): Promise<T | null> => {
                try {
                    return await getFile<T>(projectId, path, signal);
                } catch (err) {
                    if (axios.isAxiosError(err) && err.response?.status === 404) return null;
                    throw err;
                }
            },
        }),
    conmatMeta: (projectId: string, combo: string, labelHash: string) =>
        queryOptions({
            queryKey: ['dashboard', projectId, 'conmat', combo, labelHash, 'meta'],
            queryFn: ({ signal }) => getFile<IConmatMeta>(projectId, `conmat/${combo}/${labelHash}/meta.json`, signal),
        }),
    conmatMedianFull: (projectId: string, combo: string, labelHash: string, matrixSafe: string) =>
        queryOptions({
            queryKey: ['dashboard', projectId, 'conmat', combo, labelHash, matrixSafe, 'median-full'],
            queryFn: async ({ signal }): Promise<Float32Array> => {
                const res = await axiosInstance.get<ArrayBuffer>(
                    `${conmatPath(projectId, combo, labelHash, matrixSafe)}/median`,
                    { responseType: 'arraybuffer', signal }
                );
                return new Float32Array(res.data);
            },
        }),
    conmatMedian: (projectId: string, combo: string, labelHash: string, matrixSafe: string, subjectKeys: string[]) => {
        const sorted = [...subjectKeys].sort();
        return queryOptions({
            queryKey: ['dashboard', projectId, 'conmat', combo, labelHash, matrixSafe, 'median', sorted],
            queryFn: async ({ signal }): Promise<IConmatMedian> => {
                const res = await axiosInstance.post<IConmatMedian>(
                    `${conmatPath(projectId, combo, labelHash, matrixSafe)}/median`,
                    { subjects: sorted },
                    { signal }
                );
                return res.data;
            },
        });
    },
    conmatEdge: (projectId: string, combo: string, labelHash: string, matrixSafe: string, i: number, j: number) =>
        queryOptions({
            queryKey: ['dashboard', projectId, 'conmat', combo, labelHash, matrixSafe, 'edge', i, j],
            queryFn: async ({ signal }): Promise<IConmatEdge> => {
                const res = await axiosInstance.get<IConmatEdge>(
                    `${conmatPath(projectId, combo, labelHash, matrixSafe)}/edge`,
                    { params: { i, j }, signal }
                );
                return res.data;
            },
        }),
};
