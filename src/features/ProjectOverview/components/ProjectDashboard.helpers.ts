import type { IParticipantRow } from '@/domains/project/useGetParticipantsByProjectId';
import {
    ALL_GROUP,
    GROUP_COLORS,
    MAX_GROUPS,
    MISSING_COLOR,
    MISSING_GROUP,
    OTHER_GROUP,
    SUMMARY_THRESHOLD,
} from './ProjectDashboard.consts';

type CellValue = IParticipantRow[string] | null | undefined;

/** Median with ±1 SD and ±2 SD around it; null where there are too few values. */
export interface Bands {
    median: number | null;
    lo1: number | null;
    hi1: number | null;
    lo2: number | null;
    hi2: number | null;
}

/** Subjects that share a value of the group-by column, with the colour they are drawn in. */
export interface ColoredGroup {
    label: string;
    color: string;
    subjects: string[];
}

export interface NumericSeries {
    label: string;
    color: string;
    values: number[];
    bands: Bands;
    /** false for groups above SUMMARY_THRESHOLD subjects: draw the bands only */
    showPoints: boolean;
}

export interface CategoricalSeries {
    label: string;
    color: string;
    /** subjects per level, in the order of the panel's levels */
    counts: number[];
}

interface PanelBase {
    column: string;
    /** split by a group-by column (false: one "all" group) */
    grouped: boolean;
    /** subjects with a value */
    n: number;
    /** subjects without a value */
    missing: number;
}

export type DashboardPanel =
    | (PanelBase & { kind: 'numeric'; series: NumericSeries[] })
    | (PanelBase & { kind: 'categorical'; levels: string[]; series: CategoricalSeries[] });

const NUMERIC_SHARE = 0.8;
const MAX_INTEGER_LEVELS = 8;
const MISSING_TOKENS = new Set(['', 'n/a', 'nan']);

export function subjectKey(subject: string): string {
    return subject.trim().replace(/^sub-/i, '');
}

function isMissing(value: CellValue): boolean {
    return value === null || value === undefined || MISSING_TOKENS.has(String(value).trim().toLowerCase());
}

function toNumber(value: CellValue): number | null {
    if (isMissing(value) || typeof value === 'boolean') return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}

function median(sorted: number[]): number {
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function bands(values: number[]): Bands {
    const sorted = [...values].sort((a, b) => a - b);
    if (sorted.length === 0) return { median: null, lo1: null, hi1: null, lo2: null, hi2: null };
    const middle = median(sorted);
    if (sorted.length === 1) return { median: middle, lo1: null, hi1: null, lo2: null, hi2: null };
    const mean = sorted.reduce((sum, x) => sum + x, 0) / sorted.length;
    const sd = Math.sqrt(sorted.reduce((sum, x) => sum + (x - mean) ** 2, 0) / (sorted.length - 1));
    return { median: middle, lo1: middle - sd, hi1: middle + sd, lo2: middle - 2 * sd, hi2: middle + 2 * sd };
}

function indexRows(rows: IParticipantRow[]): Map<string, IParticipantRow> {
    const index = new Map<string, IParticipantRow>();
    for (const row of rows) {
        const id = row.participant_id ?? row.subject;
        if (id !== undefined && id !== null) index.set(subjectKey(String(id)), row);
    }
    return index;
}

/** Subject keys (without "sub-") of the rows, in row order. */
export function rowSubjects(rows: IParticipantRow[]): string[] {
    return [...indexRows(rows).keys()];
}

/**
 * A column is categorical when its sidecar lists Levels, when most of its values are not numbers, or when it holds
 * a few distinct integers (a 1/2 group code, a 0–5 score).
 */
export function isCategoricalColumn(rows: IParticipantRow[], column: string, hasLevels: boolean): boolean {
    if (hasLevels) return true;
    const present = rows.map((row) => row[column]).filter((value) => !isMissing(value));
    if (present.length === 0) return true;
    const numbers = present.map(toNumber);
    if (numbers.filter((number) => number !== null).length / present.length < NUMERIC_SHARE) return true;
    if (numbers.some((number) => number === null || !Number.isInteger(number))) return false;
    const distinct = new Set(numbers).size;
    return distinct <= MAX_INTEGER_LEVELS && distinct <= rows.length / 2;
}

/**
 * Splits subjects by a categorical column: largest group first, groups past MAX_GROUPS merged into "other", and
 * subjects without a value last in a grey "missing" group.
 */
export function groupSubjects(subjects: string[], rows: IParticipantRow[], column: string): ColoredGroup[] {
    const index = indexRows(rows);
    const byLabel = new Map<string, string[]>();
    const missing: string[] = [];
    for (const subject of subjects) {
        const value = index.get(subjectKey(subject))?.[column];
        if (isMissing(value)) {
            missing.push(subject);
            continue;
        }
        const label = String(value);
        byLabel.set(label, [...(byLabel.get(label) ?? []), subject]);
    }
    let groups = [...byLabel]
        .map(([label, members]) => ({ label, subjects: members }))
        .sort((a, b) => b.subjects.length - a.subjects.length || a.label.localeCompare(b.label));
    if (groups.length > MAX_GROUPS) {
        const rest = groups.slice(MAX_GROUPS - 1).flatMap((group) => group.subjects);
        groups = [...groups.slice(0, MAX_GROUPS - 1), { label: OTHER_GROUP, subjects: rest }];
    }
    const colored = groups.map((group, index) => ({ ...group, color: GROUP_COLORS[index % GROUP_COLORS.length] }));
    return missing.length ? [...colored, { label: MISSING_GROUP, color: MISSING_COLOR, subjects: missing }] : colored;
}

/**
 * Splits another set of subjects (a phenotype table's) the way `groups` split the participants, so a group keeps its
 * colour. Subjects in no group go to "missing".
 */
export function splitLike(subjects: string[], groups: ColoredGroup[]): ColoredGroup[] {
    const labelOf = new Map(groups.flatMap((group) => group.subjects.map((s) => [subjectKey(s), group.label])));
    const missing = { label: MISSING_GROUP, color: MISSING_COLOR };
    const all = groups.some((group) => group.label === MISSING_GROUP) ? groups : [...groups, missing];
    return all
        .map((group) => ({
            label: group.label,
            color: group.color,
            subjects: subjects.filter((s) => (labelOf.get(subjectKey(s)) ?? MISSING_GROUP) === group.label),
        }))
        .filter((group) => group.subjects.length > 0);
}

function compareSession(a: string | null, b: string | null): number {
    if (a === b) return 0;
    if (a === null) return -1;
    if (b === null) return 1;
    return a.localeCompare(b, undefined, { numeric: true });
}

/** One row per subject: each subject's first session, or only the rows of `session`. */
export function pickSession<T extends { subject: string; session: string | null }>(rows: T[], session: string): T[] {
    if (session !== 'first') return rows.filter((row) => row.session === session);
    const first = new Map<string, T>();
    for (const row of rows) {
        const current = first.get(row.subject);
        if (!current || compareSession(row.session, current.session) < 0) first.set(row.subject, row);
    }
    return rows.filter((row) => first.get(row.subject) === row);
}

function categoricalLevels(labels: (string | null)[], levelNames: Record<string, string | number> | undefined) {
    const counts = new Map<string, number>();
    for (const label of labels) if (label !== null) counts.set(label, (counts.get(label) ?? 0) + 1);
    const order = Object.keys(levelNames ?? {});
    const rank = (code: string) => (order.includes(code) ? order.indexOf(code) : order.length);
    return [...counts.keys()].sort(
        (a, b) => rank(a) - rank(b) || (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || a.localeCompare(b)
    );
}

/**
 * One plot's data: the values of `column` for `subjects`, per group of `split`. Numeric columns keep each group's
 * values and bands; categorical columns count subjects per level and group, with levels past MAX_GROUPS in "other".
 */
export function derivePanel(
    subjects: string[],
    rows: IParticipantRow[],
    column: string,
    options: { categorical: boolean; levelNames?: Record<string, string | number> },
    split: ColoredGroup[]
): DashboardPanel {
    const index = indexRows(rows);
    const cell = (subject: string) => index.get(subjectKey(subject))?.[column];
    const grouped = !(split.length === 1 && split[0].label === ALL_GROUP);
    if (!options.categorical) {
        const series = split
            .map((group) => {
                const values = group.subjects.map((s) => toNumber(cell(s))).filter((v): v is number => v !== null);
                const showPoints = values.length <= SUMMARY_THRESHOLD;
                return { label: group.label, color: group.color, values, bands: bands(values), showPoints };
            })
            .filter((series) => series.values.length > 0);
        const n = series.reduce((sum, s) => sum + s.values.length, 0);
        return { kind: 'numeric', column, grouped, n, missing: subjects.length - n, series };
    }
    const labelOf = (subject: string) => {
        const value = cell(subject);
        return isMissing(value) ? null : String(value);
    };
    const codes = categoricalLevels(subjects.map(labelOf), options.levelNames);
    const kept = codes.length > MAX_GROUPS ? codes.slice(0, MAX_GROUPS - 1) : codes;
    const levelIndex = (label: string) => (kept.includes(label) ? kept.indexOf(label) : kept.length);
    const levels = kept.map((code) => String(options.levelNames?.[code] ?? code));
    if (kept.length < codes.length) levels.push(OTHER_GROUP);
    const series = split
        .map((group) => {
            const counts = levels.map(() => 0);
            for (const subject of group.subjects) {
                const label = labelOf(subject);
                if (label !== null) counts[levelIndex(label)]++;
            }
            return { label: group.label, color: group.color, counts };
        })
        .filter((series) => series.counts.some((count) => count > 0));
    const n = series.reduce((sum, s) => sum + s.counts.reduce((a, b) => a + b, 0), 0);
    return { kind: 'categorical', column, grouped, n, missing: subjects.length - n, levels, series };
}
