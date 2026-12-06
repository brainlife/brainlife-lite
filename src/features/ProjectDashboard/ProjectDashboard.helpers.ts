import type { IParticipantRow } from '@/hooks/useGetParticipantsByProjectId';
import { MAX_GROUPS, MISSING_GROUP, OTHER_GROUP, SUMMARY_THRESHOLD } from './ProjectDashboard.consts';

export interface Bands {
    median: number | null;
    lo1: number | null;
    hi1: number | null;
    lo2: number | null;
    hi2: number | null;
    n: number;
}

export interface SubjectGroup {
    label: string;
    subjects: string[];
}

export interface Grouping {
    kind: 'none' | 'categorical' | 'numeric';
    groups: SubjectGroup[];
    numeric?: Map<string, number>;
}

export type FilterOp = 'eq' | 'ne' | 'lt' | 'lte' | 'gt' | 'gte' | 'notMissing';

export interface ParticipantFilter {
    column: string;
    op: FilterOp;
    value?: string | number;
}

type CellValue = IParticipantRow[string] | null | undefined;

const NUMERIC_SHARE = 0.8;
const MISSING_TOKENS = new Set(['', 'n/a', 'nan']);

export function subjectKey(subject: string): string {
    return subject.trim().replace(/^sub-/i, '');
}

export function subjectSessionKey(subject: string, session: string | null): string {
    return `${subject}|${session ?? ''}`;
}

export function shouldSummarise(n: number): boolean {
    return n > SUMMARY_THRESHOLD;
}

function isMissing(value: CellValue): boolean {
    return value === null || value === undefined || MISSING_TOKENS.has(String(value).trim().toLowerCase());
}

function toNumber(value: CellValue): number | null {
    if (isMissing(value) || typeof value === 'boolean') return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
}

function median(sorted: number[]): number {
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function bands(values: (number | null)[]): Bands {
    const xs = values.filter((v): v is number => v !== null && Number.isFinite(v)).sort((a, b) => a - b);
    const n = xs.length;
    if (n === 0) return { median: null, lo1: null, hi1: null, lo2: null, hi2: null, n };
    const m = median(xs);
    if (n === 1) return { median: m, lo1: null, hi1: null, lo2: null, hi2: null, n };
    const mean = xs.reduce((s, x) => s + x, 0) / n;
    const sd = Math.sqrt(xs.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1));
    return { median: m, lo1: m - sd, hi1: m + sd, lo2: m - 2 * sd, hi2: m + 2 * sd, n };
}

/** `series[subject][node]` -> one Bands per node. */
export function bandsAlong(series: (number | null)[][]): Bands[] {
    const nodes = series.reduce((max, row) => Math.max(max, row.length), 0);
    return Array.from({ length: nodes }, (_, i) => bands(series.map((row) => row[i] ?? null)));
}

function indexRows(participants: IParticipantRow[]): Map<string, IParticipantRow> {
    const index = new Map<string, IParticipantRow>();
    for (const row of participants) {
        const id = row.subject ?? row.participant_id;
        if (id !== undefined && id !== null) index.set(subjectKey(String(id)), row);
    }
    return index;
}

function bySizeThenLabel(a: SubjectGroup, b: SubjectGroup): number {
    return b.subjects.length - a.subjects.length || a.label.localeCompare(b.label);
}

function groupCategorical(subjects: string[], cells: Map<string, CellValue>): Grouping {
    const byLabel = new Map<string, string[]>();
    const missing: string[] = [];
    for (const s of subjects) {
        const v = cells.get(s);
        if (isMissing(v)) {
            missing.push(s);
            continue;
        }
        const label = String(v);
        const bucket = byLabel.get(label);
        if (bucket) bucket.push(s);
        else byLabel.set(label, [s]);
    }
    let groups = [...byLabel].map(([label, subs]) => ({ label, subjects: subs })).sort(bySizeThenLabel);
    if (groups.length > MAX_GROUPS) {
        const keep = groups.slice(0, MAX_GROUPS - 1);
        const rest = groups.slice(MAX_GROUPS - 1).flatMap((g) => g.subjects);
        groups = [...keep, { label: OTHER_GROUP, subjects: rest }];
    }
    if (missing.length) groups.push({ label: MISSING_GROUP, subjects: missing });
    return { kind: 'categorical', groups };
}

export function groupSubjects(
    subjects: string[],
    participants: IParticipantRow[] | null,
    column: string | null,
    options?: { categorical?: boolean }
): Grouping {
    if (!participants || !column) return { kind: 'none', groups: [{ label: 'all', subjects }] };
    const rows = indexRows(participants);
    const cells = new Map<string, CellValue>(subjects.map((s) => [s, rows.get(subjectKey(s))?.[column]]));
    const present = subjects.filter((s) => !isMissing(cells.get(s)));
    const parsed = present.filter((s) => toNumber(cells.get(s)) !== null);
    if (!options?.categorical && present.length > 0 && parsed.length / present.length >= NUMERIC_SHARE) {
        const withValue = new Set(parsed);
        const numeric = new Map(parsed.map((s) => [s, toNumber(cells.get(s)) as number]));
        const groups = [
            { label: 'all', subjects: subjects.filter((s) => withValue.has(s)) },
            { label: MISSING_GROUP, subjects: subjects.filter((s) => !withValue.has(s)) },
        ].filter((g) => g.subjects.length > 0);
        return { kind: 'numeric', groups, numeric };
    }
    return groupCategorical(subjects, cells);
}

function matches(value: CellValue, filter: ParticipantFilter): boolean {
    if (isMissing(value)) return false;
    if (filter.op === 'notMissing') return true;
    if (filter.op === 'eq') return String(value) === String(filter.value);
    if (filter.op === 'ne') return String(value) !== String(filter.value);
    const a = toNumber(value);
    const b = toNumber(filter.value);
    if (a === null || b === null) return false;
    if (filter.op === 'lt') return a < b;
    if (filter.op === 'lte') return a <= b;
    if (filter.op === 'gt') return a > b;
    return a >= b;
}

export function applyFilters(
    subjects: string[],
    participants: IParticipantRow[] | null,
    filters: ParticipantFilter[]
): string[] {
    if (!participants || filters.length === 0) return subjects;
    const rows = indexRows(participants);
    return subjects.filter((s) => {
        const row = rows.get(subjectKey(s));
        return filters.every((f) => matches(row?.[f.column], f));
    });
}

function compareSession(a: string | null, b: string | null): number {
    if (a === b) return 0;
    if (a === null) return -1;
    if (b === null) return 1;
    return a.localeCompare(b, undefined, { numeric: true });
}

export function pickSession<T extends { subject: string; session: string | null }>(
    rows: T[],
    session: 'first' | 'all' | string
): T[] {
    if (session === 'all') return rows;
    if (session !== 'first') return rows.filter((r) => r.session === session);
    const first = new Map<string, T>();
    for (const r of rows) {
        const cur = first.get(r.subject);
        if (!cur || compareSession(r.session, cur.session) < 0) first.set(r.subject, r);
    }
    return rows.filter((r) => first.get(r.subject) === r);
}

export interface SortedCoverage {
    subjects: string[];
    datatype_ids: string[];
    cells: number[][];
}

/** Rows sorted by number of available derivatives (desc), columns by how many subjects have them (desc). */
export function sortCoverage(coverage: SortedCoverage): SortedCoverage {
    const rowScore = coverage.cells.map((row) => row.filter((c) => c === 1).length);
    const colScore = coverage.datatype_ids.map((_, j) => coverage.cells.filter((row) => row[j] === 1).length);
    const rows = coverage.subjects.map((_, i) => i).sort((a, b) => rowScore[b] - rowScore[a] || a - b);
    const cols = coverage.datatype_ids.map((_, j) => j).sort((a, b) => colScore[b] - colScore[a] || a - b);
    return {
        subjects: rows.map((i) => coverage.subjects[i]),
        datatype_ids: cols.map((j) => coverage.datatype_ids[j]),
        cells: rows.map((i) => cols.map((j) => coverage.cells[i][j] ?? 0)),
    };
}
