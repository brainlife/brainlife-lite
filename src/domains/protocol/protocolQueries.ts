import { queryOptions } from '@tanstack/react-query';
import axios from 'axios';
import axiosInstance from '@/app/axios.config';
import { isStaleSignInError, retryUnlessRefused } from '@/lib/queryRetry';
import { IProjectProtocolEntry } from '@/domains/project/Project.model';

export type ProtocolScope = 'center' | 'lab' | 'project';

export interface IProtocolBasedOn {
    protocol: string;
    version: number;
    /** null when the viewer cannot see the source */
    name: string | null;
    newer: boolean | null;
}

/** A protocol the viewer cannot otherwise see arrives reduced to the first five fields. */
export interface IProtocolRow {
    _id: string;
    name: string;
    scope: ProtocolScope;
    owner: { kind: 'organization' | 'project'; id?: string };
    current_version: number;
    desc?: string;
    update_date?: string;
    based_on?: IProtocolBasedOn | null;
    /** omitted with usable=true */
    usage?: IProtocolUsage;
}

/** Counts of the projects using a protocol. `hidden` projects are only counted, never named. */
export interface IProtocolUsage {
    projects: number;
    older: number;
    flagged: number;
    hidden: number;
}

/** A project using a protocol; sessions count the newest report of each session. */
export interface IProtocolProjectRow {
    _id: string;
    name: string;
    entries: { label: string; version: number }[];
    older: boolean;
    last_report: string | null;
    sessions: { passed: number; flagged: number; accepted: number; rejected: number };
}

export type ProtocolProjectsSort = 'name' | 'older' | 'flagged' | 'last';

export interface IProtocolProjects {
    count: number;
    hidden: number;
    current_version: number;
    projects: IProtocolProjectRow[];
}

export interface IProjectProtocolEntryRow extends IProjectProtocolEntry {
    /** null for a removed protocol */
    name: string | null;
    current_version: number | null;
    usable: boolean;
}

export interface IOrganizationProtocols {
    organization: { id: string; name: string; kind: 'lab' | 'center'; parent: string | null };
    can_edit: boolean;
    protocols: IProtocolRow[];
}

export interface IProjectProtocols {
    project: { _id: string; name: string };
    can_edit: boolean;
    protocols: IProtocolRow[];
    /** with usable=true: one per visit type, in stored order */
    entries?: IProjectProtocolEntryRow[];
}

export interface IProtocolDetail {
    _id: string;
    name: string;
    desc: string;
    owner: { kind: 'organization' | 'project'; id: string };
    scope: ProtocolScope;
    current_version: number;
    based_on: IProtocolBasedOn | null;
    can_edit: boolean;
    version: { version: number; schema: unknown; note?: string; user_id?: string; create_date?: string };
    versions: { version: number; note?: string; create_date?: string }[];
}

const url = (path: string) => `${import.meta.env.VITE_WAREHOUSE_API_URL}${path}`;

export const protocolQueries = {
    all: () => ['protocol'],
    byOrganization: (orgId: string) =>
        queryOptions({
            queryKey: ['protocol', 'organization', orgId],
            queryFn: async ({ signal }) => {
                const res = await axiosInstance.get<IOrganizationProtocols>(url('protocol'), {
                    params: { organization: orgId },
                    signal,
                });
                return res.data;
            },
            enabled: !!orgId,
            retry: retryUnlessRefused,
        }),
    byProject: (projectId: string, opts: { usable?: boolean } = {}) =>
        queryOptions({
            queryKey: ['protocol', 'project', projectId, { usable: !!opts.usable }],
            queryFn: async ({ signal }) => {
                const params: Record<string, string> = { project: projectId };
                if (opts.usable) params.usable = 'true';
                const res = await axiosInstance.get<IProjectProtocols>(url('protocol'), { params, signal });
                return res.data;
            },
            enabled: !!projectId,
            retry: retryUnlessRefused,
        }),
    projects: (protocolId: string, params: { q: string; sort: ProtocolProjectsSort; skip: number; limit: number }) =>
        queryOptions({
            queryKey: ['protocol', 'projects', protocolId, params],
            queryFn: async ({ signal }) => {
                const res = await axiosInstance.get<IProtocolProjects>(
                    url(`protocol/${encodeURIComponent(protocolId)}/projects`),
                    { params: { ...params, q: params.q.trim() || undefined }, signal }
                );
                return res.data;
            },
            enabled: !!protocolId,
            retry: retryUnlessRefused,
            placeholderData: (previous) => previous,
        }),
    detail: (protocolId: string, version?: number) =>
        queryOptions({
            queryKey: ['protocol', 'detail', protocolId, version ?? 'current'],
            queryFn: async ({ signal }): Promise<IProtocolDetail | null> => {
                try {
                    const res = await axiosInstance.get<IProtocolDetail>(
                        url(`protocol/${encodeURIComponent(protocolId)}`),
                        { params: version === undefined ? undefined : { version }, signal }
                    );
                    return res.data;
                } catch (err) {
                    // The warehouse answers 401 for a protocol the viewer may not see: read it as "not visible".
                    const status = axios.isAxiosError(err) ? err.response?.status : undefined;
                    if ((status === 401 || status === 403) && !isStaleSignInError(err)) return null;
                    throw err;
                }
            },
            enabled: !!protocolId,
            retry: retryUnlessRefused,
        }),
};
