import { queryOptions } from '@tanstack/react-query';
import axiosInstance from '@/app/axios.config';
import { retryUnlessRefused } from '@/lib/helper';
import { OrganizationRoles } from './organizationRoles';

export type OrganizationKind = 'lab' | 'center';

export interface IOrganization {
    _id: string;
    name: string;
    kind: OrganizationKind;
    /** id of the center a lab belongs to */
    parent?: string | null;
    /** one of the shapes auth stores: [{role, members}] or {admin: [], admins: []} */
    roles?: OrganizationRoles;
    /** auth id of the creator, who counts as an administrator */
    owner?: string | number | null;
}

/** Counts that warehouse rolls up for a lab, a center, or one of their rows. No names of datasets or subjects. */
export interface IOrganizationMetrics {
    projects: number;
    datasets: {
        count: number;
        size: number;
        subjects_summed: number;
        datatypes: { datatype: string; count: number; size: number }[];
    };
    app_runs: { native: number; bids_app: number; total: number };
    compute_hours: number;
    compute_by_resource: { name: string; hours: number }[];
    jobs: { requested: number; running: number; finished: number; failed: number; stopped: number };
    last_activity: string | null;
    /** scan sessions checked against a protocol: the newest report of each session */
    sessions: { total: number; passed: number; flagged: number; accepted: number; rejected: number };
    last_session: string | null;
    visit_types: { total: number; older: number };
    projects_with_flags: number;
}

export interface IOrganizationSummaryRow extends IOrganizationMetrics {
    kind: 'lab' | 'project';
    id: string;
    name: string;
    admins: string[];
}

export interface IOrganizationSummary {
    organization: { id: string; name: string; kind: OrganizationKind; parent: string | null };
    totals: IOrganizationMetrics;
    /** a center: one per lab plus projects filed under the center; a lab: one per project */
    rows: IOrganizationSummaryRow[];
    apps: { app: string; name: string | null; runs: number }[];
}

const url = (path: string) => `${import.meta.env.VITE_AUTH_API_URL}${path}`;

export const organizationQueries = {
    /** Roll-up for administrators and staff of the organization or its center (warehouse answers 401 to others). */
    summary: (organizationId: string) =>
        queryOptions({
            queryKey: ['organization', 'summary', organizationId],
            queryFn: async ({ signal }) => {
                const res = await axiosInstance.get<IOrganizationSummary>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}organization/${encodeURIComponent(organizationId)}/summary`,
                    { signal }
                );
                return res.data;
            },
            enabled: !!organizationId,
            retry: retryUnlessRefused,
        }),
    /** Organizations the user holds a role in; platform administrators get all of them. */
    list: () =>
        queryOptions({
            queryKey: ['organization', 'list'],
            queryFn: async ({ signal }) => {
                const res = await axiosInstance.get<IOrganization[]>(url('organization'), { signal });
                return res.data;
            },
            retry: retryUnlessRefused,
        }),
    detail: (organizationId: string | null | undefined) =>
        queryOptions({
            queryKey: ['organization', 'detail', organizationId ?? ''],
            queryFn: async ({ signal }) => {
                const res = await axiosInstance.get<IOrganization>(
                    url(`organization/${encodeURIComponent(organizationId ?? '')}`),
                    { signal }
                );
                return res.data;
            },
            enabled: !!organizationId,
            retry: retryUnlessRefused,
        }),
};
