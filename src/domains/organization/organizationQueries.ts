import { queryOptions } from '@tanstack/react-query';
import axiosInstance from '@/app/axios.config';
import { retryUnlessRefused } from '@/lib/queryRetry';
import type { IOrganizationPathLevel } from './organizationPath';
import { OrganizationRoles } from './organizationRoles';

export type OrganizationKind = 'lab' | 'center';

export interface IOrganization {
    _id: string;
    name: string;
    kind: OrganizationKind;
    /** ids of a center's live labs (auth sends them with one organization, not in the list) */
    children?: string[];
    /** id of the center a lab belongs to */
    parent?: string | null;
    /** one of the shapes auth stores: [{role, members}] or {admin: [], admins: []} */
    roles?: OrganizationRoles;
    /** auth id of the creator, who counts as an administrator */
    owner?: string | number | null;
}

/** Counts that warehouse rolls up for a lab, a center, or one of their rows. No names of datasets or subjects. */
/** A standard pipeline's step on the dashboard: tasks of every copy in the row's projects, as counts. */
export interface IPipelineStepStatus {
    step: string;
    name: string | null;
    app_name: string | null;
    waiting: number;
    running: number;
    done: number;
    failed: number;
}

export interface IPipelineStatus {
    id: string;
    name: string;
    active: boolean;
    /** projects whose admin paused it */
    paused_projects: number;
    steps: IPipelineStepStatus[];
}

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
    /** standard pipelines reaching these projects, step by step */
    pipelines: IPipelineStatus[];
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

const EMPTY_METRICS: Omit<
    IOrganizationMetrics,
    'projects' | 'datasets' | 'app_runs' | 'compute_hours' | 'jobs' | 'last_activity'
> = {
    compute_by_resource: [],
    sessions: { total: 0, passed: 0, flagged: 0, accepted: 0, rejected: 0 },
    last_session: null,
    visit_types: { total: 0, older: 0 },
    projects_with_flags: 0,
    pipelines: [],
};

/** Fills the fields an older warehouse does not send yet (sessions, visit types, compute per resource, pipelines) with zeros. */
export function withSummaryDefaults(summary: IOrganizationSummary): IOrganizationSummary {
    const fill = <T extends IOrganizationMetrics>(metrics: T): T => ({ ...EMPTY_METRICS, ...metrics });
    return { ...summary, totals: fill(summary.totals), rows: summary.rows.map(fill), apps: summary.apps ?? [] };
}

const url = (path: string) => `${import.meta.env.VITE_AUTH_API_URL}${path}`;

export const organizationQueries = {
    /** Roll-up for the organization's own directors and managers (warehouse answers 401 to others). */
    summary: (organizationId: string) =>
        queryOptions({
            queryKey: ['organization', 'summary', organizationId],
            queryFn: async ({ signal }) => {
                const res = await axiosInstance.get<IOrganizationSummary>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}organization/${encodeURIComponent(organizationId)}/summary`,
                    { signal }
                );
                return withSummaryDefaults(res.data);
            },
            enabled: !!organizationId,
            retry: retryUnlessRefused,
        }),
    /**
     * The center and lab an organization sits in, top first, with whether the viewer can open each. Pass the
     * project when the viewer reaches it from a project filed there (warehouse answers 401 to everyone else).
     */
    path: (organizationId: string | null | undefined, projectId?: string) =>
        queryOptions({
            queryKey: ['organization', 'path', organizationId ?? '', projectId ?? ''],
            queryFn: async ({ signal }) => {
                const res = await axiosInstance.get<{ path: IOrganizationPathLevel[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}organization/${encodeURIComponent(organizationId ?? '')}/path`,
                    { signal, params: projectId ? { project: projectId } : undefined }
                );
                return res.data.path;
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
