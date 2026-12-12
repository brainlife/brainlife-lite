import { computeTileDetail, runsTileDetail } from '@/domains/task/TaskRuns.helpers';
import { type WindowSummary } from '@/domains/task/TaskRuns.helpers';
import { timeAgo } from '@/lib/helper';
import type { IDashboardSummary } from '@/domains/dashboard/dashboardQueries';
import type { IProject } from '@/domains/project/Project.model';
import prettyBytes from 'pretty-bytes';

export interface RunsAccess {
    /** amaretti returns the project's runs to this viewer */
    runsVisible: boolean;
    runsError: boolean;
}

/**
 * amaretti's GET /task returns a project's runs only to the admins and members of its auth group. Guests are not
 * in that group, so they, other signed-in users and signed-out visitors would see zero runs.
 */
export function canSeeProjectRuns(project: IProject, userId: string | undefined): boolean {
    if (!userId) return false;
    return (project.admins ?? []).includes(userId) || (project.members ?? []).includes(userId);
}

function runsUnavailable({ runsVisible, runsError }: RunsAccess) {
    if (!runsVisible) return { value: '—', detail: 'runs are not available to you', trend: undefined };
    if (runsError) return { value: '—', detail: 'could not load runs', trend: undefined };
    return null;
}

export function dataTile(datasets: IProject['stats']['datasets'] | undefined) {
    return {
        value: prettyBytes(datasets?.size ?? 0),
        detail: `${(datasets?.count ?? 0).toLocaleString()} datasets · ${(datasets?.subject_count ?? 0).toLocaleString()} subjects`,
    };
}

export function runsTile(last30: WindowSummary, bidsAppRunCount: number, access: RunsAccess) {
    const runs = last30.finished + last30.failed;
    return (
        runsUnavailable(access) ?? {
            value: runs.toLocaleString(),
            detail: runs === 0 ? 'no runs in this project' : runsTileDetail(last30, bidsAppRunCount),
            trend: last30.dailyRuns,
        }
    );
}

export function computeTile(last30: WindowSummary, access: RunsAccess) {
    return (
        runsUnavailable(access) ?? {
            value: `${Math.round(last30.computeHours).toLocaleString()} h`,
            detail: computeTileDetail(last30),
            trend: last30.dailyHours,
        }
    );
}

/** `summaryUnavailable`: the summary request failed (403/500), as opposed to a 404 for a dashboard not built yet. */
export function derivativesTile(summary: IDashboardSummary | null, summaryUnavailable: boolean) {
    if (!summary)
        return { value: '—', detail: summaryUnavailable ? 'dashboard unavailable' : 'dashboard not built yet' };
    return {
        value: summary.datatypes.length.toLocaleString(),
        detail: `types · updated ${timeAgo(summary.updated)}`,
        extra: summary.hasSessions ? `${summary.sessions.length.toLocaleString()} sessions` : undefined,
    };
}
