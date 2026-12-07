import { useQueries } from '@tanstack/react-query';
import { useMemo } from 'react';
import { dashboardQueries, type IParcTableFile } from '@/hooks/dashboardQueries';
import { MISSING_GROUP, OTHER_GROUP } from '../ProjectDashboard.consts';
import {
    bands,
    cohensD,
    outlierCounts,
    countMany,
    pickRuns,
    pickSession,
    shouldSummarise,
    spearman,
    type Bands,
    type Grouping,
} from '../ProjectDashboard.helpers';
import { groupColor, type TractControls } from './useTractProfiles';

export type RoiControls = TractControls;

/** Tables probed under parcstats/<combo>/, in order; summary.json does not list them. */
export const CANDIDATE_TABLES = ['cortex', 'subcortical', 'lh.cortex', 'rh.cortex', 'rois', 'whole_brain'];

export interface RoiPoint {
    subject: string;
    value: number;
    /** value of the split column (numeric split only) */
    x?: number;
}

export interface RoiGroup {
    group: string;
    color: string;
    bands: Bands;
    points: RoiPoint[];
    /** draw every subject (group is small enough) */
    showPoints: boolean;
}

export interface RankedRoi {
    roi: string;
    median: number;
    lo1: number | null;
    hi1: number | null;
    lo2: number | null;
    hi2: number | null;
    /** visible subjects more than 3 SD from this ROI's mean */
    outliers: number;
}

/** One ROI's group effect: Cohen's d with its 95% CI, or Spearman's r (no interval). */
export interface RoiEffect {
    roi: string;
    value: number;
    lo: number | null;
    hi: number | null;
}

export interface RoiEffects {
    /** 'd': Cohen's d between the two largest real groups; 'r': Spearman's r against the numeric split column */
    kind: 'd' | 'r' | 'none';
    /** largest |value| first */
    rows: RoiEffect[];
    /** 'd': [first group, second group]; d is second − first */
    names: string[];
    /** why there is nothing to show ('none') */
    note: string;
}

export interface RoiStats {
    kind: Grouping['kind'];
    groups: RoiGroup[];
    ranked: RankedRoi[];
    effects: RoiEffects;
    /** shown subject-sessions where several runs matched the tag filter (the newest is used) */
    multipleRuns: number;
}

const noEffects: RoiEffects = { kind: 'none', rows: [], names: [], note: '' };
const emptyStats: RoiStats = { kind: 'none', groups: [], ranked: [], effects: noEffects, multipleRuns: 0 };
const allParts = { groups: true, ranked: true, effects: true };
const byMagnitude = (a: RoiEffect, b: RoiEffect) => Math.abs(b.value) - Math.abs(a.value);

/**
 * Per-ROI effect of the split: Cohen's d between the two largest groups (the missing and other buckets never take
 * part) for a categorical split, Spearman's r against the column for a numeric one. Descriptive only.
 */
export function roiEffects(
    rois: string[],
    columns: (number | null)[][],
    subjects: string[],
    grouping: Grouping
): RoiEffects {
    if (grouping.kind === 'none') return { ...noEffects, note: 'Pick a split column to compare groups' };
    if (grouping.kind === 'numeric') {
        const x = subjects.map((s) => grouping.numeric?.get(s) ?? null);
        const rows = rois
            .flatMap((roi, i): RoiEffect[] => {
                const r = spearman(x, columns[i]);
                return r === null ? [] : [{ roi, value: r, lo: null, hi: null }];
            })
            .sort(byMagnitude);
        return { kind: 'r', rows, names: [], note: rows.length ? '' : 'Too few subjects with values' };
    }
    const real = grouping.groups.filter((g) => g.label !== MISSING_GROUP && g.label !== OTHER_GROUP).slice(0, 2);
    if (real.length < 2) return { ...noEffects, note: 'The split needs two groups to compare' };
    const member = real.map((g) => new Set(g.subjects));
    const rows = rois
        .flatMap((roi, i): RoiEffect[] => {
            const values = (k: number) => columns[i].filter((_v, s) => member[k].has(subjects[s]));
            const d = cohensD(values(0), values(1));
            return d ? [{ roi, value: d.value, lo: d.lo, hi: d.hi }] : [];
        })
        .sort(byMagnitude);
    return {
        kind: 'd',
        rows,
        names: real.map((g) => g.label),
        note: rows.length ? '' : 'Too few subjects with values in each group',
    };
}

/** Index by name in the file's own lists; -1 when absent (never falls back to 0). */
function cell(row: (number | null)[][], r: number, m: number): number | null {
    if (r < 0 || m < 0) return null;
    const v = row?.[r]?.[m];
    return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

export function deriveRoiStats(
    file: IParcTableFile,
    roi: string,
    measure: string,
    controls: RoiControls,
    parts = allParts
): RoiStats {
    const m = file.measures.indexOf(measure);
    const runs = pickRuns(file.subjects, controls.tagFilter);
    const picked = pickSession(runs.rows, controls.session);
    const visible = new Set(controls.visibleSubjects([...new Set(picked.map((r) => r.subject))]));
    const rows = picked.filter((r) => visible.has(r.subject));
    const grouping = controls.groupsFor([...new Set(rows.map((r) => r.subject))]);

    const r = file.rois.indexOf(roi);
    const groups = parts.groups
        ? grouping.groups.map((g, i): RoiGroup => {
              const members = new Set(g.subjects);
              const points = rows
                  .filter((row) => members.has(row.subject))
                  .flatMap((row) => {
                      const value = cell(row.values, r, m);
                      if (value === null) return [];
                      const x = grouping.numeric?.get(row.subject);
                      if (grouping.kind === 'numeric' && x === undefined) return [];
                      return [{ subject: row.subject, value, ...(x !== undefined ? { x } : {}) }];
                  });
              return {
                  group: g.label,
                  color: groupColor(g.label, i),
                  bands: bands(points.map((p) => p.value)),
                  points,
                  showPoints: !shouldSummarise(points.length),
              };
          })
        : [];

    // one column of values per ROI, rows in `rows` order
    const columnsOf = (list: typeof rows) => file.rois.map((_n, i) => list.map((row) => cell(row.values, i, m)));
    const columns = parts.ranked || parts.effects ? columnsOf(rows) : [];
    // Session "All" repeats subjects: outliers are counted on each subject's first session (Ruling B12-3)
    const outliers = parts.ranked
        ? outlierCounts(controls.session === 'all' ? columnsOf(pickSession(rows, 'first')) : columns)
        : [];
    const ranked = parts.ranked
        ? file.rois
              .flatMap((name, i): RankedRoi[] => {
                  const b = bands(columns[i]);
                  return b.median === null
                      ? []
                      : [
                            {
                                roi: name,
                                median: b.median,
                                lo1: b.lo1,
                                hi1: b.hi1,
                                lo2: b.lo2,
                                hi2: b.hi2,
                                outliers: outliers[i],
                            },
                        ];
              })
              .sort((a, b) => b.median - a.median)
        : [];
    // repeated sessions of one subject are not independent observations, so no effect sizes under "All"
    const effects = !parts.effects
        ? noEffects
        : controls.session === 'all'
          ? { ...noEffects, note: 'Choose one session to compare groups' }
          : roiEffects(
                file.rois,
                columns,
                rows.map((row) => row.subject),
                grouping
            );
    return { kind: grouping.kind, groups, ranked, effects, multipleRuns: countMany(rows, runs.many) };
}

const tablePath = (combo: string, table: string) => `parcstats/${combo}/${table}.json`;

/**
 * The tables of a combo. When the summary lists them they are used as is; otherwise the candidates are
 * probed (a 404 means the table does not exist).
 */
export function useRoiTables(projectId: string, combo: string, listed?: string[]) {
    const probing = !listed;
    const results = useQueries({
        queries: CANDIDATE_TABLES.map((table) => ({
            ...dashboardQueries.optionalFile<IParcTableFile>(projectId, tablePath(combo, table)),
            enabled: !!combo && probing,
        })),
    });
    if (listed) return { tables: listed, loading: false, error: false };
    const found = CANDIDATE_TABLES.filter((_t, i) => !!results[i]?.data);
    const loading = !!combo && results.some((q) => q.isPending);
    const failed = results.length > 0 && results.every((q) => q.isError);
    return { tables: found, loading, error: failed };
}

export function useRoiStats(
    projectId: string,
    combo: string,
    table: string,
    roi: string,
    measure: string,
    controls: RoiControls,
    parts = allParts
) {
    const [query] = useQueries({
        queries: [
            {
                ...dashboardQueries.optionalFile<IParcTableFile>(projectId, tablePath(combo, table)),
                enabled: !!combo && !!table,
            },
        ],
    });
    const { session, visibleSubjects, groupsFor, highlightedSubject, tagFilter } = controls;
    const { groups: wantGroups, ranked: wantRanked, effects: wantEffects } = parts;
    const file = query.data ?? null;
    const stats = useMemo(
        () =>
            file
                ? deriveRoiStats(
                      file,
                      roi,
                      measure,
                      { session, visibleSubjects, groupsFor, highlightedSubject, tagFilter },
                      { groups: wantGroups, ranked: wantRanked, effects: wantEffects }
                  )
                : emptyStats,
        [
            file,
            roi,
            measure,
            session,
            visibleSubjects,
            groupsFor,
            highlightedSubject,
            tagFilter,
            wantGroups,
            wantRanked,
            wantEffects,
        ]
    );
    return {
        file,
        ...stats,
        loading: !!table && query.isPending && query.fetchStatus !== 'idle',
        error: query.isError,
    };
}
