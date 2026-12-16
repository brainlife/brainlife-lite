import { queryOptions } from '@tanstack/react-query';
import axios from 'axios';
import axiosInstance from '@/app/axios.config';
import { retryUnlessRefused } from '@/lib/queryRetry';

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
    card: DashboardCard | null;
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

export const dashboardQueries = {
    summary: (projectId: string) =>
        queryOptions({
            queryKey: ['dashboard', projectId, 'summary'],
            queryFn: async ({ signal }): Promise<IDashboardSummary | null> => {
                try {
                    const res = await axiosInstance.get<IDashboardSummary>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}dashboard/${encodeURIComponent(projectId)}/summary`,
                        { signal }
                    );
                    return res.data;
                } catch (err) {
                    // No summary yet (404), or a private project the user is not a member of (401/403):
                    // the spec gives non-members nothing, so both read as "no dashboard" rather than an error.
                    const status = axios.isAxiosError(err) ? err.response?.status : undefined;
                    if (status === 404 || status === 401 || status === 403) return null;
                    throw err;
                }
            },
            retry: retryUnlessRefused,
        }),
};
