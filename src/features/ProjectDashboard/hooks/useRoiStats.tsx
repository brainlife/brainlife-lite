import { useQueries } from '@tanstack/react-query';
import { useMemo } from 'react';
import { dashboardQueries, type IParcTableFile } from '@/hooks/dashboardQueries';
import { pickSession, bands, shouldSummarise, type Bands, type Grouping } from '../ProjectDashboard.helpers';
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
}

export interface RoiStats {
    kind: Grouping['kind'];
    groups: RoiGroup[];
    ranked: RankedRoi[];
}

const emptyStats: RoiStats = { kind: 'none', groups: [], ranked: [] };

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
    parts = { groups: true, ranked: true }
): RoiStats {
    const m = file.measures.indexOf(measure);
    const picked = pickSession(file.subjects, controls.session);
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

    const ranked = parts.ranked
        ? file.rois
              .flatMap((name, i): RankedRoi[] => {
                  const b = bands(rows.map((row) => cell(row.values, i, m)));
                  return b.median === null
                      ? []
                      : [{ roi: name, median: b.median, lo1: b.lo1, hi1: b.hi1, lo2: b.lo2, hi2: b.hi2 }];
              })
              .sort((a, b) => b.median - a.median)
        : [];
    return { kind: grouping.kind, groups, ranked };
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
    parts = { groups: true, ranked: true }
) {
    const [query] = useQueries({
        queries: [
            {
                ...dashboardQueries.optionalFile<IParcTableFile>(projectId, tablePath(combo, table)),
                enabled: !!combo && !!table,
            },
        ],
    });
    const { session, visibleSubjects, groupsFor, highlightedSubject } = controls;
    const { groups: wantGroups, ranked: wantRanked } = parts;
    const file = query.data ?? null;
    const stats = useMemo(
        () =>
            file
                ? deriveRoiStats(
                      file,
                      roi,
                      measure,
                      { session, visibleSubjects, groupsFor, highlightedSubject },
                      { groups: wantGroups, ranked: wantRanked }
                  )
                : emptyStats,
        [file, roi, measure, session, visibleSubjects, groupsFor, highlightedSubject, wantGroups, wantRanked]
    );
    return {
        file,
        ...stats,
        loading: !!table && query.isPending && query.fetchStatus !== 'idle',
        error: query.isError,
    };
}
