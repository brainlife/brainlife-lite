import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { dashboardQueries, type IReportsFile } from '@/hooks/dashboardQueries';
import { countMany, pickRuns, pickSession } from '../ProjectDashboard.helpers';
import type { DashboardControls } from './useDashboardControls';
import { groupColor } from './useTractProfiles';

export type ReportsControls = Pick<DashboardControls, 'session' | 'visibleSubjects' | 'groupsFor' | 'tagFilter'>;

export interface ReportCell {
    subject: string;
    hasReport: boolean;
    datasetId: string | null;
    date: string | null;
    session: string | null;
    group: string;
}

export interface ReportGroup {
    group: string;
    color: string;
}

export interface ReportsResult {
    cells: ReportCell[];
    groups: ReportGroup[];
    /** shown subjects where several runs matched the tag filter (the newest is used) */
    multipleRuns: number;
}

/** One cell per visible project subject, in the given order; filled when the (session-picked) reports file has an entry. */
export function deriveReports(
    file: IReportsFile | undefined,
    subjects: string[],
    controls: ReportsControls
): ReportsResult {
    const runs = pickRuns(file?.subjects ?? [], controls.tagFilter);
    const picked = pickSession(runs.rows, controls.session);
    const byId = new Map<string, (typeof picked)[number]>();
    for (const r of picked) if (!byId.has(r.subject)) byId.set(r.subject, r);
    const visible = controls.visibleSubjects(subjects);
    const grouping = controls.groupsFor(visible);
    const groupOf = new Map(grouping.groups.flatMap((g) => g.subjects.map((s) => [s, g.label] as const)));
    const cells = visible.map((subject): ReportCell => {
        const r = byId.get(subject);
        return {
            subject,
            hasReport: !!r,
            datasetId: r?.dataset_id ?? null,
            date: r?.date ?? null,
            session: r?.session ?? null,
            group: groupOf.get(subject) ?? 'all',
        };
    });
    const groups = grouping.groups.map((g, i) => ({ group: g.label, color: groupColor(g.label, i) }));
    const shown = new Set(visible);
    const multipleRuns = countMany(
        [...byId.values()].filter((r) => shown.has(r.subject)),
        runs.many
    );
    return { cells, groups, multipleRuns };
}

export function useReports(projectId: string, combo: string, controls: ReportsControls, subjects: string[]) {
    const q = useQuery({
        ...dashboardQueries.file<IReportsFile>(projectId, `reports/${combo}.json`),
        enabled: !!combo,
    });
    const { session, visibleSubjects, groupsFor, tagFilter } = controls;
    const file = q.data;
    const derived = useMemo(
        () => deriveReports(file, subjects, { session, visibleSubjects, groupsFor, tagFilter }),
        [file, subjects, session, visibleSubjects, groupsFor, tagFilter]
    );
    return {
        ...derived,
        loading: !!combo && q.isPending && q.fetchStatus !== 'idle',
        error: q.isError,
    };
}
