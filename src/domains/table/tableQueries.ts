import { queryOptions } from '@tanstack/react-query';
import axiosInstance from '@/app/axios.config';
import { retryUnlessRefused } from '@/lib/queryRetry';

export type TableCell = string | number | boolean | null;

/** A project table (GET /table/:projectId): participants.tsv first, then phenotype, samples, sessions, ... */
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

/** The warehouse caps one page of rows at this many. */
export const TABLE_ROWS_LIMIT = 10000;

const tablesUrl = (projectId: string) => `${import.meta.env.VITE_WAREHOUSE_API_URL}table/${projectId}`;

// The warehouse serves tables to the project's admins and members only.
export const tableQueries = {
    list: (projectId: string, enabled = true) =>
        queryOptions({
            queryKey: ['tables', projectId],
            queryFn: async ({ signal }) =>
                (await axiosInstance.get<IProjectTable[]>(tablesUrl(projectId), { signal })).data,
            enabled: !!projectId && enabled,
            retry: retryUnlessRefused,
        }),
    rows: (projectId: string, tableId: string | undefined) =>
        queryOptions({
            queryKey: ['tables', projectId, tableId, 'rows'],
            queryFn: async ({ signal }) =>
                (
                    await axiosInstance.get<{ table: IProjectTable; rows: ITableRow[] }>(
                        `${tablesUrl(projectId)}/${tableId}`,
                        { params: { limit: TABLE_ROWS_LIMIT }, signal }
                    )
                ).data,
            enabled: !!projectId && !!tableId,
            retry: retryUnlessRefused,
        }),
};
