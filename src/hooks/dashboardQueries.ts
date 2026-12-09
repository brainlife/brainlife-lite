import { queryOptions } from '@tanstack/react-query';
import axios from 'axios';
import axiosInstance from '@/axios.config';
import { retryUnlessRefused } from '@/utils/helper';

export type DashboardCard = 'tractmeasures' | 'parcstats' | 'conmat' | 'reports';

export interface IDashboardCombo {
    key: string;
    app_id: string;
    app_name: string;
    tags: string[];
    subjects: number;
    /** parcstats combos: the tables the combo has (absent in older summaries) */
    tables?: string[];
    /** rows kept: one per subject-session and user-tag set (absent in older summaries) */
    runs?: number;
    /** user tag -> subjects with a run carrying it (absent in older summaries) */
    user_tags?: Record<string, number>;
}

export interface IDashboardDatatype {
    datatype_id: string;
    name: string;
    card: string | null;
    subjects: number;
}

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

const root = (projectId: string) => `${import.meta.env.VITE_WAREHOUSE_API_URL}dashboard/${projectId}`;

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
};
