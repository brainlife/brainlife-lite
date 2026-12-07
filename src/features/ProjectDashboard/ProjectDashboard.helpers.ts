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

/** User tags a run must carry (`require`, all of them) and must not carry (`exclude`, any of them). */
export interface TagFilter {
    require: string[];
    exclude: string[];
}

export const NO_TAG_FILTER: TagFilter = { require: [], exclude: [] };

export function isTagFilterEmpty(filter: TagFilter): boolean {
    return filter.require.length === 0 && filter.exclude.length === 0;
}

/** One run of an App for a subject-session; files built before user tags carry no `tags` or `date`. */
interface Run {
    subject: string;
    session: string | null;
    dataset_id?: string;
    tags?: string[];
    date?: string;
}

/** Same order as the warehouse build: the later date wins, then the larger dataset id. */
function isNewer(a: Run, b: Run): boolean {
    if ((a.date ?? '') !== (b.date ?? '')) return (a.date ?? '') > (b.date ?? '');
    return (a.dataset_id ?? '') > (b.dataset_id ?? '');
}

/**
 * The runs the user-tag filter keeps, then the newest per subject-session. `many` holds the subject-session keys
 * where more than one run matched, so a card can say the newest was used.
 */
export function pickRuns<T extends Run>(rows: T[], filter: TagFilter): { rows: T[]; many: Set<string> } {
    const matching = rows.filter((r) => {
        const tags = r.tags ?? [];
        return filter.require.every((t) => tags.includes(t)) && !filter.exclude.some((t) => tags.includes(t));
    });
    const best = new Map<string, T>();
    const many = new Set<string>();
    for (const r of matching) {
        const key = subjectSessionKey(r.subject, r.session);
        const cur = best.get(key);
        if (cur) many.add(key);
        if (!cur || isNewer(r, cur)) best.set(key, r);
    }
    const kept = new Set(best.values());
    return { rows: matching.filter((r) => kept.has(r)), many };
}

/** How many of `rows` (after the session pick and filters) had several matching runs. */
export function countMany(rows: { subject: string; session: string | null }[], many: Set<string>): number {
    return many.size === 0 ? 0 : rows.filter((r) => many.has(subjectSessionKey(r.subject, r.session))).length;
}

/** Tag filter in the URL: "final,-test" (a leading "-" excludes); "~" is an explicit empty filter. */
export function parseTagFilter(raw: string | null): TagFilter | null {
    if (raw === null) return null;
    const parts = raw === '~' ? [] : raw.split(',').filter(Boolean);
    return {
        require: parts.filter((t) => !t.startsWith('-')),
        exclude: parts.filter((t) => t.startsWith('-')).map((t) => t.slice(1)),
    };
}

export function formatTagFilter(filter: TagFilter): string {
    return isTagFilterEmpty(filter) ? '~' : [...filter.require, ...filter.exclude.map((t) => `-${t}`)].join(',');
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

const finite = (values: (number | null)[]) => values.filter((v): v is number => v !== null && Number.isFinite(v));
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
const sampleVariance = (xs: number[], m = mean(xs)) => xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1);

export interface EffectSize {
    value: number;
    lo: number;
    hi: number;
}

/**
 * Cohen's d of `b` against `a`: (mean b − mean a) / pooled SD, pooled SD = √(((na−1)·sa² + (nb−1)·sb²) / (na+nb−2)).
 * 95% CI by the normal approximation (Hedges & Olkin): SE = √((na+nb)/(na·nb) + d²/(2·(na+nb))), d ± 1.96·SE.
 * Null with fewer than 2 values in a group or no spread at all.
 */
export function cohensD(a: (number | null)[], b: (number | null)[]): EffectSize | null {
    const xa = finite(a);
    const xb = finite(b);
    const na = xa.length;
    const nb = xb.length;
    if (na < 2 || nb < 2) return null;
    const ma = mean(xa);
    const mb = mean(xb);
    const pooled = Math.sqrt(((na - 1) * sampleVariance(xa, ma) + (nb - 1) * sampleVariance(xb, mb)) / (na + nb - 2));
    if (!(pooled > 0)) return null;
    const d = (mb - ma) / pooled;
    const se = Math.sqrt((na + nb) / (na * nb) + (d * d) / (2 * (na + nb)));
    return { value: d, lo: d - 1.96 * se, hi: d + 1.96 * se };
}

/** Ranks 1..n, ties get their average rank. */
function ranks(xs: number[]): number[] {
    const order = xs.map((x, i) => ({ x, i })).sort((p, q) => p.x - q.x);
    const out = new Array<number>(xs.length);
    for (let start = 0; start < order.length; ) {
        let end = start;
        while (end + 1 < order.length && order[end + 1].x === order[start].x) end++;
        const rank = (start + end) / 2 + 1;
        for (let k = start; k <= end; k++) out[order[k].i] = rank;
        start = end + 1;
    }
    return out;
}

/** Spearman's rank correlation (Pearson's r of the ranks, ties averaged) over the pairs where both are finite. */
export function spearman(x: (number | null)[], y: (number | null)[]): number | null {
    const pairs = x.flatMap((xi, i) => {
        const yi = y[i];
        return xi !== null && yi !== null && Number.isFinite(xi) && Number.isFinite(yi) ? [[xi, yi]] : [];
    });
    if (pairs.length < 3) return null;
    const rx = ranks(pairs.map((p) => p[0]));
    const ry = ranks(pairs.map((p) => p[1]));
    const mx = mean(rx);
    const my = mean(ry);
    let sxy = 0;
    let sxx = 0;
    let syy = 0;
    for (let i = 0; i < rx.length; i++) {
        sxy += (rx[i] - mx) * (ry[i] - my);
        sxx += (rx[i] - mx) ** 2;
        syy += (ry[i] - my) ** 2;
    }
    return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : null;
}

/** Per column of values (one column per ROI), how many values lie more than `limit` SD from the column mean. */
export function outlierCounts(columns: (number | null)[][], limit = 3): number[] {
    return columns.map((column) => {
        const xs = finite(column);
        if (xs.length < 3) return 0;
        const m = mean(xs);
        const sd = Math.sqrt(sampleVariance(xs, m));
        return sd > 0 ? xs.filter((x) => Math.abs(x - m) / sd > limit).length : 0;
    });
}
