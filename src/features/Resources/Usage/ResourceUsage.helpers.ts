import type { IProjectLite } from '@/domains/project/projectQueries';
import type { IResource } from '@/domains/resource/Resource.model';
import type { IResourceUsagePoint } from '@/domains/resource/resourceQueries';

const HOUR_MS = 60 * 60 * 1000;

/** The classic resource page only lists projects with more than 10 hours of walltime. */
export const MIN_PROJECT_HOURS = 10;

export type ResourceUsageSample = { date: Date; runningJobs: number };

/** Turns the `/resource/usage/:id` pairs ([unix seconds, running jobs]) into chart samples. */
export function toUsageSamples(points: IResourceUsagePoint[]): ResourceUsageSample[] {
    return points
        .filter(([seconds, value]) => Number.isFinite(seconds) && Number.isFinite(value))
        .map(([seconds, value]) => ({ date: new Date(seconds * 1000), runningJobs: value }));
}

export function hasAnyUsage(samples: ResourceUsageSample[]) {
    return samples.some((sample) => sample.runningJobs > 0);
}

export type ProjectUsageRow = {
    groupId: number;
    project: IProjectLite | undefined;
    hours: number;
    jobs: number;
};

/**
 * Per-project usage from `resource.stats.projects`, largest first. Projects under the classic
 * 10-hour cut-off are counted in `hiddenCount` rather than listed.
 */
export function buildProjectUsageRows(
    stats: IResource['stats'] | undefined,
    projects: IProjectLite[] | undefined
): { rows: ProjectUsageRow[]; hiddenCount: number } {
    const projectByGroupId = new Map((projects ?? []).map((project) => [project.group_id, project]));
    const allRows = (stats?.projects ?? []).map((entry) => ({
        groupId: entry._id,
        project: projectByGroupId.get(entry._id),
        hours: (entry.total_walltime ?? 0) / HOUR_MS,
        jobs: entry.count ?? 0,
    }));
    const rows = allRows.filter((row) => row.hours > MIN_PROJECT_HOURS).sort((a, b) => b.hours - a.hours);
    return { rows, hiddenCount: allRows.length - rows.length };
}
