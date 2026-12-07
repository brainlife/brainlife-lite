import { useQueries, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import {
    dashboardQueries,
    type ITractFile,
    type ITractIndexFile,
    type ITractSummaryFile,
} from '@/hooks/dashboardQueries';
import { GROUP_COLORS, MISSING_COLOR, MISSING_GROUP } from '../ProjectDashboard.consts';
import {
    bandsAlong,
    countMany,
    pickRuns,
    pickSession,
    shouldSummarise,
    type Bands,
    type Grouping,
} from '../ProjectDashboard.helpers';
import type { DashboardControls } from './useDashboardControls';

export type TractControls = Pick<
    DashboardControls,
    'session' | 'visibleSubjects' | 'groupsFor' | 'highlightedSubject' | 'tagFilter'
>;

export interface ProfileSubject {
    subject: string;
    values: (number | null)[];
    /** value of the split column (numeric split only) */
    value?: number;
}

export interface ProfileTrace {
    group: string;
    color: string;
    bands: Bands[];
    /** present when the group is small enough to draw every subject, or for the highlighted subject */
    subjects?: ProfileSubject[];
}

export interface TractProfile {
    traces: ProfileTrace[];
    nodes: number[];
    singleValue: boolean;
    kind: Grouping['kind'];
    /** shown subject-sessions where several runs matched the tag filter (the newest is used) */
    multipleRuns: number;
}

export interface TractPoint {
    subject: string;
    /** one value per tract, in `tracts` order */
    means: (number | null)[];
    value?: number;
}

export interface TractMeans {
    tracts: string[];
    kind: Grouping['kind'];
    groups: { group: string; color: string; points: TractPoint[]; showPoints: boolean }[];
    multipleRuns: number;
}

export function groupColor(label: string, index: number): string {
    return label === MISSING_GROUP ? MISSING_COLOR : GROUP_COLORS[index % GROUP_COLORS.length];
}

/** Rows (one per subject-session) after the run pick, session pick and visibility filter, grouped by subject. */
function visibleRows<T extends { subject: string; session: string | null; tags?: string[]; date?: string }>(
    rows: T[],
    controls: TractControls
) {
    const runs = pickRuns(rows, controls.tagFilter);
    const picked = pickSession(runs.rows, controls.session);
    const visible = new Set(controls.visibleSubjects([...new Set(picked.map((r) => r.subject))]));
    const bySubject = new Map<string, T[]>();
    for (const r of picked) {
        if (!visible.has(r.subject)) continue;
        bySubject.set(r.subject, [...(bySubject.get(r.subject) ?? []), r]);
    }
    const multipleRuns = countMany([...bySubject.values()].flat(), runs.many);
    return { bySubject, grouping: controls.groupsFor([...bySubject.keys()]), multipleRuns };
}

export function deriveProfile(file: ITractFile, measure: string, controls: TractControls): TractProfile {
    const m = file.measures.indexOf(measure);
    const { bySubject, grouping, multipleRuns } = visibleRows(file.subjects, controls);
    const traces = grouping.groups.map((g, i): ProfileTrace => {
        const rows = g.subjects.flatMap((s) => bySubject.get(s) ?? []);
        const all = rows.map((r) => ({
            subject: r.subject,
            values: m < 0 ? [] : r.values[m] ?? [],
            ...(grouping.numeric?.has(r.subject) ? { value: grouping.numeric.get(r.subject) } : {}),
        }));
        const individuals = shouldSummarise(rows.length)
            ? all.filter((s) => s.subject === controls.highlightedSubject)
            : all;
        return {
            group: g.label,
            color: groupColor(g.label, i),
            bands: bandsAlong(all.map((s) => s.values)),
            ...(individuals.length ? { subjects: individuals } : {}),
        };
    });
    return { traces, nodes: file.nodes, singleValue: file.nodes.length === 0, kind: grouping.kind, multipleRuns };
}

export function deriveTractMeans(file: ITractSummaryFile, measure: string, controls: TractControls): TractMeans {
    const m = file.measures.indexOf(measure);
    const { bySubject, grouping, multipleRuns } = visibleRows(file.subjects, controls);
    const groups = grouping.groups.map((g, i) => {
        const points = g.subjects.flatMap((s) =>
            (bySubject.get(s) ?? []).map((r) => ({
                subject: r.subject,
                means: r.means.map((row) => (m < 0 ? null : row?.[m] ?? null)),
                ...(grouping.numeric?.has(s) ? { value: grouping.numeric.get(s) } : {}),
            }))
        );
        return { group: g.label, color: groupColor(g.label, i), points, showPoints: !shouldSummarise(points.length) };
    });
    return { tracts: file.tracts, kind: grouping.kind, groups, multipleRuns };
}

const indexPath = (combo: string) => `tractmeasures/${combo}/index.json`;

export function useTractIndex(projectId: string, combo: string) {
    return useQuery(dashboardQueries.file<ITractIndexFile>(projectId, indexPath(combo)));
}

/** Profiles for one or several tracts of a combo; `loading` until every file arrived, `error` if any failed. */
export function useTractProfileSet(
    projectId: string,
    combo: string,
    tracts: string[],
    measure: string,
    controls: TractControls,
    enabled = true
) {
    const index = useTractIndex(projectId, combo);
    const slugs = useMemo(() => tracts.map((t) => index.data?.slugs[t]), [tracts, index.data]);
    const files = useQueries({
        queries: slugs.map((slug) => ({
            ...dashboardQueries.file<ITractFile>(projectId, `tractmeasures/${combo}/tracts/${slug}.json`),
            enabled: !!slug && enabled,
        })),
    });
    const { session, visibleSubjects, groupsFor, highlightedSubject, tagFilter } = controls;
    const loading = index.isPending || files.some((f) => f.isPending && f.fetchStatus !== 'idle');
    const error = index.isError || files.some((f) => f.isError);
    // changes whenever any file's data changes; a fixed-size dependency, unlike spreading the results
    const dataKey = files.map((f) => f.dataUpdatedAt).join();
    const items = useMemo(
        () =>
            tracts.map((tract, i) => {
                const data = files[i]?.data;
                return {
                    tract,
                    profile: data
                        ? deriveProfile(data, measure, {
                              session,
                              visibleSubjects,
                              groupsFor,
                              highlightedSubject,
                              tagFilter,
                          })
                        : null,
                };
            }),
        // eslint-disable-next-line react-hooks/exhaustive-deps -- dataKey stands for the files' data
        [tracts, measure, session, visibleSubjects, groupsFor, highlightedSubject, tagFilter, dataKey]
    );
    return { items, loading, error };
}

export function useTractProfiles(
    projectId: string,
    combo: string,
    tract: string,
    measure: string,
    controls: TractControls,
    enabled = true
) {
    const tracts = useMemo(() => [tract], [tract]);
    const { items, loading, error } = useTractProfileSet(projectId, combo, tracts, measure, controls, enabled);
    const profile = items[0]?.profile ?? null;
    return {
        traces: profile?.traces ?? [],
        nodes: profile?.nodes ?? [],
        singleValue: profile?.singleValue ?? false,
        kind: profile?.kind ?? 'none',
        multipleRuns: profile?.multipleRuns ?? 0,
        loading,
        error,
    };
}

export function useTractMeans(
    projectId: string,
    combo: string,
    measure: string,
    controls: TractControls,
    enabled = true
) {
    const query = useQuery({
        ...dashboardQueries.file<ITractSummaryFile>(projectId, `tractmeasures/${combo}/summary.json`),
        enabled,
    });
    const { session, visibleSubjects, groupsFor, highlightedSubject, tagFilter } = controls;
    const means = useMemo(
        () =>
            query.data
                ? deriveTractMeans(query.data, measure, {
                      session,
                      visibleSubjects,
                      groupsFor,
                      highlightedSubject,
                      tagFilter,
                  })
                : null,
        [query.data, measure, session, visibleSubjects, groupsFor, highlightedSubject, tagFilter]
    );
    return { means, loading: enabled && query.isPending, error: query.isError };
}
