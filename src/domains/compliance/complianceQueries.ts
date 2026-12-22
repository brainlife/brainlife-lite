import { queryOptions } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import axiosInstance from '@/app/axios.config';
import { isStaleSignInError, retryUnlessRefused } from '@/lib/queryRetry';

export type ComplianceStatus = 'passed' | 'flagged' | 'accepted' | 'rejected';

export interface IComplianceReportRow {
    _id: string;
    project: string;
    /** visit type */
    label: string;
    protocol: string;
    version: number;
    session: { subject: string; session?: string };
    source: 'dicompare-web' | 'cli' | 'capture';
    summary: { acquisitions: number; passed: number; failed: number; warnings: number };
    status: ComplianceStatus;
    posted_status: 'passed' | 'flagged';
    note?: string;
    decided_by?: string;
    decided_date?: string;
    user_id: string;
    create_date: string;
}

export interface IComplianceReport extends IComplianceReportRow {
    report: { complianceResults: unknown[] };
}

export interface IComplianceListParams {
    latest?: boolean;
    label?: string;
    status?: string;
    limit?: number;
    skip?: number;
}

const url = (path: string) => `${import.meta.env.VITE_WAREHOUSE_API_URL}${path}`;

// Reports are for project members only: a refusal (401/403) reads as "nothing to show", not an error.
async function nullWhenRefused<T>(read: () => Promise<T>): Promise<T | null> {
    try {
        return await read();
    } catch (err) {
        const status = isAxiosError(err) ? err.response?.status : undefined;
        if ((status === 401 || status === 403) && !isStaleSignInError(err)) return null;
        throw err;
    }
}

export const complianceQueries = {
    list: (projectId: string, opts: IComplianceListParams = {}) => {
        const params: Record<string, string | number> = {};
        if (opts.latest) params.latest = 'true';
        if (opts.label !== undefined) params.label = opts.label;
        if (opts.status !== undefined) params.status = opts.status;
        if (opts.limit !== undefined) params.limit = opts.limit;
        if (opts.skip !== undefined) params.skip = opts.skip;
        return queryOptions({
            queryKey: ['compliance', projectId, 'list', params],
            queryFn: ({ signal }) =>
                nullWhenRefused(async () => {
                    const res = await axiosInstance.get<{ count: number; reports: IComplianceReportRow[] }>(
                        url(`project/${encodeURIComponent(projectId)}/compliance`),
                        { params, signal }
                    );
                    return res.data;
                }),
            enabled: !!projectId,
            retry: retryUnlessRefused,
        });
    },
    detail: (projectId: string, reportId: string) =>
        queryOptions({
            queryKey: ['compliance', projectId, 'report', reportId],
            queryFn: ({ signal }) =>
                nullWhenRefused(async () => {
                    const res = await axiosInstance.get<IComplianceReport>(
                        url(`compliance/${encodeURIComponent(reportId)}`),
                        { signal }
                    );
                    return res.data;
                }),
            enabled: !!reportId,
            retry: retryUnlessRefused,
        }),
};
