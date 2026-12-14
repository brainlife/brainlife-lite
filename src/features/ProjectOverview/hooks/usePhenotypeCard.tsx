import type { IParticipantRow } from '@/domains/project/useGetParticipantsByProjectId';
import { type IProjectTable, type ITableRow, tableQueries } from '@/domains/table/tableQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { ID_COLUMNS } from '../components/ProjectDashboard.consts';
import {
    type ColoredGroup,
    type DashboardPanel,
    derivePanel,
    isCategoricalColumn,
    pickSession,
    subjectKey,
} from '../components/ProjectDashboard.helpers';

/** The default session choice: each subject's first session. */
export const FIRST_SESSION = 'first';

export function phenotypeColumns(table: IProjectTable | undefined, rows: ITableRow[]): string[] {
    const names = table?.column_order?.length ? table.column_order : Object.keys(rows[0]?.values ?? {});
    return names.filter((name) => !ID_COLUMNS.has(name));
}

const sessionLabel = (session: string | null | undefined) => (session ? session.replace(/^ses-/i, '') : null);

/** The session labels (without "ses-") the table's rows carry, in natural order. */
export function phenotypeSessions(rows: ITableRow[]): string[] {
    const labels = new Set(rows.flatMap((row) => sessionLabel(row.session) ?? []));
    return [...labels].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

/** One row per subject (the chosen session's, or the first), keyed by subject like a participants row. */
export function phenotypeRowsBySubject(rows: ITableRow[], session: string): IParticipantRow[] {
    const keyed = rows.flatMap((row) =>
        row.subject_key ? [{ subject: subjectKey(row.subject_key), session: sessionLabel(row.session), row }] : []
    );
    return pickSession(keyed, session).map(({ subject, row }) => {
        const cells: IParticipantRow = {};
        for (const [name, value] of Object.entries(row.values)) if (value !== null) cells[name] = value;
        return { ...cells, participant_id: subject };
    });
}

export function derivePhenotypePanel(
    table: IProjectTable | undefined,
    rows: ITableRow[],
    column: string,
    session: string,
    splitFor: (subjects: string[]) => ColoredGroup[]
): DashboardPanel {
    const bySubject = phenotypeRowsBySubject(rows, session);
    const subjects = bySubject.map((row) => String(row.participant_id));
    const levelNames = table?.columns?.[column]?.Levels;
    const categorical = isCategoricalColumn(bySubject, column, !!levelNames);
    return derivePanel(subjects, bySubject, column, { categorical, levelNames }, splitFor(subjects));
}

/** The Phenotypes part of the Participants card: the chosen phenotype table, session and column, and its plot. */
export function usePhenotypeCard(
    projectId: string,
    canReadTables: boolean,
    splitFor: (subjects: string[]) => ColoredGroup[]
) {
    const tablesQuery = useQuery(tableQueries.list(projectId, canReadTables));
    const tables = useMemo(
        () => (tablesQuery.data ?? []).filter((table) => table.kind === 'phenotype'),
        [tablesQuery.data]
    );
    const [pickedTableId, setTableId] = useState<string | null>(null);
    const table = tables.find((candidate) => candidate._id === pickedTableId) ?? tables[0];

    const rowsQuery = useQuery(tableQueries.rows(projectId, table?._id));
    const rows = useMemo(() => rowsQuery.data?.rows ?? [], [rowsQuery.data]);
    const loadedTable = rowsQuery.data?.table ?? table;

    const sessions = useMemo(() => phenotypeSessions(rows), [rows]);
    const [pickedSession, setSession] = useState(FIRST_SESSION);
    const session = sessions.includes(pickedSession) ? pickedSession : FIRST_SESSION;

    const columns = useMemo(() => phenotypeColumns(loadedTable, rows), [loadedTable, rows]);
    const [pickedColumn, setColumn] = useState<string | null>(null);
    const column = pickedColumn && columns.includes(pickedColumn) ? pickedColumn : columns[0] ?? null;

    const panel = useMemo(
        () => (column ? derivePhenotypePanel(loadedTable, rows, column, session, splitFor) : null),
        [loadedTable, rows, column, session, splitFor]
    );

    return {
        tables,
        table,
        setTableId,
        sessions,
        session,
        setSession,
        columns,
        column,
        setColumn,
        panel,
        isLoading: tablesQuery.isLoading || rowsQuery.isLoading,
        isError: tablesQuery.isError || rowsQuery.isError,
    };
}
