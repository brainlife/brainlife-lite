import { IProject } from '@/domains/project/Project.model';
import { summarizeComputeByResource } from '@/domains/resource/Resource.helpers';
import type { FailureGroup } from '@/domains/task/TaskRuns.helpers';
import { MS_PER_HOUR } from '@/lib/durations';
import { timeAgo } from '@/lib/timeAgo';

export interface ProjectTotals {
    projects: number;
    size: number;
    datasets: number;
    subjects: number;
    computeHours: number;
}

/** Sums of project stats. Compute hours are all-time walltime across all members' runs. */
export function summarizeProjects(projects: IProject[]): ProjectTotals {
    const totals: ProjectTotals = { projects: projects.length, size: 0, datasets: 0, subjects: 0, computeHours: 0 };
    for (const { stats } of projects) {
        totals.size += stats?.datasets?.size ?? 0;
        totals.datasets += stats?.datasets?.count ?? 0;
        totals.subjects += stats?.datasets?.subject_count ?? 0;
        for (const resource of stats?.resources ?? [])
            totals.computeHours += (resource.total_walltime ?? 0) / MS_PER_HOUR;
    }
    return totals;
}

/** Projects with a data agreement the user has not accepted yet (only where they are a member or guest). */
export function projectsWithUnacceptedAgreements(
    projects: IProject[],
    userAgreements: Record<string, boolean | undefined>
): IProject[] {
    return projects.filter((project) =>
        (project.agreements ?? []).some((agreement) => agreement._id && !userAgreements[agreement._id])
    );
}

/** Active resources the user relies on (by id) whose status is not ok. */
export function downResources<T extends { _id?: string; status?: string; active?: boolean }>(
    resources: T[],
    usedIds: Set<string>
): T[] {
    return resources.filter(
        (resource) => resource._id && usedIds.has(resource._id) && resource.active !== false && resource.status !== 'ok'
    );
}

export type AttentionSeverity = 'error' | 'warning' | 'info';
export interface AttentionItem {
    key: string;
    severity: AttentionSeverity;
    title: string;
    detail: string;
    action: string;
    to: string;
}

/** What the user can act on now, in this order: failed runs, data agreements to accept, resources that are down. */
export function attentionItems({
    projects,
    memberProjects,
    failures,
    apps,
    userAgreements,
    resources,
    now,
    projectScoped = false,
}: {
    projects: IProject[];
    memberProjects: IProject[]; // where the user is a member or guest
    failures: FailureGroup[];
    apps: { github?: string; name?: string }[];
    userAgreements: Record<string, boolean | undefined>;
    resources: { _id?: string; name?: string; status?: string; active?: boolean; lastok_date?: string }[];
    now: Date;
    projectScoped?: boolean;
}): AttentionItem[] {
    const projectByGroup = new Map(projects.map((project) => [project.group_id, project]));
    const appName = (service: string) => apps.find((app) => app.github === service)?.name ?? service.split('/').pop();
    const failed = failures.map((failure) => {
        const project = failure.groupId === undefined ? undefined : projectByGroup.get(failure.groupId);
        return {
            key: `fail-${failure.service}-${failure.groupId}`,
            severity: 'error' as const,
            title: `${appName(failure.service)} failed ${failure.count} time${failure.count === 1 ? '' : 's'}`,
            detail: projectScoped
                ? timeAgo(failure.lastFailed, now.valueOf())
                : `${project?.name ?? 'Project'} · ${timeAgo(failure.lastFailed, now.valueOf())}`,
            action: 'Open',
            to: project ? `/projects/${project._id}/processing/processes` : '/projects?scope=mine',
        };
    });
    const agreements = projectsWithUnacceptedAgreements(memberProjects, userAgreements).map((project) => ({
        key: `agreement-${project._id}`,
        severity: 'warning' as const,
        title: 'Data agreement not accepted',
        detail: projectScoped
            ? 'Required to access this project’s data'
            : `${project.name} · required to access its data`,
        action: 'Review',
        to: `/projects/${project._id}`,
    }));
    const usedIds = new Set(summarizeComputeByResource(projects).map((total) => total.resourceId));
    const down = downResources(resources, usedIds).map((resource) => ({
        key: `resource-${resource._id}`,
        severity: 'error' as const,
        title: `Resource ${resource.name} is ${resource.status ?? 'unavailable'}`,
        detail: resource.lastok_date
            ? `Last OK ${timeAgo(resource.lastok_date, now.valueOf())}`
            : projectScoped
              ? 'Used by this project'
              : 'Used by your projects',
        action: 'Details',
        to: `/resources/${resource._id}`,
    }));
    return [...failed, ...agreements, ...down];
}

/** Questions offered under the SKAI bar: the latest failure first, then general ones. */
export function skaiSuggestions(latestFailedApp: string | undefined): string[] {
    return [
        latestFailedApp ? `Why did ${latestFailedApp} fail this week?` : 'Did any of my runs fail this week?',
        'Summarize my runs this month',
        'Which datatypes take the most space in my projects?',
    ];
}
