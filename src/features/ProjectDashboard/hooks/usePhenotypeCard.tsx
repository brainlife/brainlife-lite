import type { IParticipantRow } from '@/hooks/useGetParticipantsByProjectId';
import { type IProjectTable, type ITableRow, tableQueries } from '@/hooks/tableQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { MISSING_GROUP } from '../ProjectDashboard.consts';
import { groupSubjects, pickSession, subjectKey } from '../ProjectDashboard.helpers';
import { type DashboardControls, isFewIntegers } from './useDashboardControls';
import useProjectTables from './useProjectTables';
import { groupColor } from './useTractProfiles';

export type PhenotypeControls = Pick<
    DashboardControls,
    'participantsAvailable' | 'visibleSubjects' | 'groupsFor' | 'session'
>;

/** One split group's share of the column: values (numeric) or a count per level (categorical). */
export interface PhenotypeSeries {
    label: string;
    color: string;
    values: number[];
    counts: number[];
}

export interface PhenotypePanel {
    kind: 'numeric' | 'categorical';
    column: string;
    /** categorical levels as shown (Levels labels when the table defines them), in Levels order or largest first */
    levels: string[];
    /** visible subjects with a value */
    n: number;
    /** visible subjects without a value */
    missing: number;
    series: PhenotypeSeries[];
}

const ID_COLUMNS = new Set(['participant_id', 'subject', 'session_id', 'session']);

/** Columns to offer: the table's column order (else the first row's keys), without the subject and session ids. */
export function phenotypeColumns(table: IProjectTable | undefined, rows: ITableRow[]): string[] {
    const names = table?.column_order?.length ? table.column_order : Object.keys(rows[0]?.values ?? {});
    return names.filter((name) => !ID_COLUMNS.has(name));
}

const sessionLabel = (session: string | null | undefined) => (session ? session.replace(/^ses-/i, '') : null);

/**
 * One row per subject as a participants-like row (`subject` = subject key): the controls' session when rows have
 * sessions (labels compared without "ses-"; the first session when no row has it), else the first; cells without a
 * value are left out.
 */
export function phenotypeRowsBySubject(rows: ITableRow[], session: string): IParticipantRow[] {
    const keyed = rows.flatMap((row) =>
        row.subject_key ? [{ subject: subjectKey(row.subject_key), session: sessionLabel(row.session), row }] : []
    );
    const sessionless = keyed.every((entry) => entry.session === null);
    const wanted = session === 'first' || session === 'all' ? session : sessionLabel(session) ?? 'first';
    const known = wanted === 'first' || wanted === 'all' || keyed.some((entry) => entry.session === wanted);
    return pickSession(keyed, sessionless || !known ? 'first' : wanted).map(({ subject, row }) => {
        const cells: IParticipantRow = {};
        for (const [name, value] of Object.entries(row.values)) if (value !== null) cells[name] = value;
        return { ...cells, subject };
    });
}

/**
 * Distribution of one phenotype column over the visible subjects, split into the controls' groups. A column is
 * categorical with Levels metadata or at most 8 distinct integers (the controls' rule), numeric when most values
 * parse as numbers, else categorical.
 */
export function derivePhenotypePanel(
    table: IProjectTable | undefined,
    rows: ITableRow[],
    column: string,
    controls: Pick<PhenotypeControls, 'visibleSubjects' | 'groupsFor' | 'session'>
): PhenotypePanel {
    const bySubject = phenotypeRowsBySubject(rows, controls.session);
    const visible = controls.visibleSubjects(bySubject.map((row) => String(row.subject)));
    const categorical = !!table?.columns?.[column]?.Levels || isFewIntegers(bySubject, column);
    const grouping = groupSubjects(visible, bySubject, column, { categorical });
    const split = controls.groupsFor(visible).groups.map((group, index) => ({
        label: group.label,
        color: groupColor(group.label, index),
        subjects: group.subjects,
    }));
    if (grouping.kind === 'numeric') {
        const numeric = grouping.numeric ?? new Map<string, number>();
        return {
            kind: 'numeric',
            column,
            levels: [],
            n: numeric.size,
            missing: visible.length - numeric.size,
            series: split
                .map(({ label, color, subjects }) => ({
                    label,
                    color,
                    values: subjects.flatMap((subject) => (numeric.has(subject) ? [numeric.get(subject)!] : [])),
                    counts: [],
                }))
                .filter((series) => series.values.length > 0),
        };
    }
    // Levels order when the table defines it (else largest first); subjects without a value are counted apart
    const levelNames = table?.columns?.[column]?.Levels;
    const order = Object.keys(levelNames ?? {});
    const rank = (code: string) => (order.includes(code) ? order.indexOf(code) : order.length);
    const valued = grouping.groups
        .filter((group) => group.label !== MISSING_GROUP)
        .map((group, index) => ({ ...group, index }))
        .sort((a, b) => rank(a.label) - rank(b.label) || a.index - b.index);
    const codes = valued.map((group) => group.label);
    const levelOf = new Map(valued.flatMap((group) => group.subjects.map((s) => [s, group.label])));
    return {
        kind: 'categorical',
        column,
        levels: codes.map((code) => String(levelNames?.[code] ?? code)),
        n: levelOf.size,
        missing: visible.length - levelOf.size,
        series: split
            .map(({ label, color, subjects }) => ({
                label,
                color,
                values: [],
                counts: codes.map((code) => subjects.filter((subject) => levelOf.get(subject) === code).length),
            }))
            .filter((series) => series.counts.some((count) => count > 0)),
    };
}

/** Phenotype tables of the project, the picked table and column, and the column's distribution by split group. */
export function usePhenotypeCard(projectId: string, controls: PhenotypeControls) {
    const tablesQuery = useProjectTables(projectId, controls.participantsAvailable);
    const tables = useMemo(
        () => (tablesQuery.data ?? []).filter((table) => table.kind === 'phenotype'),
        [tablesQuery.data]
    );
    const [pickedTableId, setTableId] = useState<string | null>(null);
    const table = tables.find((t) => t._id === pickedTableId) ?? tables[0];
    const rowsQuery = useQuery(tableQueries.rows(projectId, table?._id));
    const rows = useMemo(() => rowsQuery.data?.rows ?? [], [rowsQuery.data]);
    const columns = useMemo(
        () => phenotypeColumns(rowsQuery.data?.table ?? table, rows),
        [rowsQuery.data, table, rows]
    );
    const [pickedColumn, setColumn] = useState<string | null>(null);
    const column = pickedColumn && columns.includes(pickedColumn) ? pickedColumn : columns[0] ?? null;
    const { visibleSubjects, groupsFor, session } = controls;
    const panel = useMemo(
        () => (column ? derivePhenotypePanel(table, rows, column, { visibleSubjects, groupsFor, session }) : null),
        [table, rows, column, visibleSubjects, groupsFor, session]
    );
    return {
        tables,
        table,
        setTableId,
        columns,
        column,
        setColumn,
        panel,
        isLoading: tablesQuery.isLoading || rowsQuery.isLoading,
        isError: rowsQuery.isError,
    };
}
