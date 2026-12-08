import { queryOptions } from '@tanstack/react-query';
import axiosInstance from '@/axios.config';

export type TableCell = string | number | boolean | null;

/** A project table (GET /table/:projectid): participants.tsv first, then phenotype, samples, sessions, ... */
export interface IProjectTable {
    _id: string;
    name: string;
    /** 'participants', 'phenotype', 'samples', 'sessions', 'scans' or any other word */
    kind: string;
    path?: string;
    columns?: Record<
        string,
        { LongName?: string; Units?: string; Description?: string; Levels?: Record<string, string | number> }
    >;
    column_order?: string[];
    row_count?: number;
    read_only?: boolean;
}

/** One row of a table, linked to a subject (without "sub-") and optionally a session. */
export interface ITableRow {
    subject_key?: string | null;
    session?: string | null;
    filename?: string | null;
    dataset?: string | null;
    values: Record<string, TableCell>;
}

/** Rows per request the warehouse allows at most. */
export const TABLE_ROWS_LIMIT = 10000;

/** An access refusal will not change on a retry; other failures are retried up to 3 times. */
export function retryUnlessRefused(count: number, error: unknown): boolean {
    const status = (error as { response?: { status?: number } } | null)?.response?.status;
    return status !== 401 && status !== 403 && count < 3;
}

const root = (projectId: string) => `${import.meta.env.VITE_WAREHOUSE_API_URL}table/${projectId}`;

export const tableQueries = {
    all: () => ['tables'],
    list: (projectId: string, enabled = true) =>
        queryOptions({
            queryKey: [...tableQueries.all(), projectId],
            queryFn: async ({ signal }) => (await axiosInstance.get<IProjectTable[]>(root(projectId), { signal })).data,
            enabled: !!projectId && enabled,
            retry: retryUnlessRefused,
        }),
    rows: (projectId: string, tableId: string | undefined) =>
        queryOptions({
            queryKey: [...tableQueries.all(), projectId, tableId, 'rows'],
            queryFn: async ({ signal }) =>
                (
                    await axiosInstance.get<{ table: IProjectTable; rows: ITableRow[] }>(
                        `${root(projectId)}/${tableId}`,
                        { params: { limit: TABLE_ROWS_LIMIT }, signal }
                    )
                ).data,
            enabled: !!projectId && !!tableId,
            retry: retryUnlessRefused,
        }),
};
