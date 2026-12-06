import { legacyBrainlifeStringToColor } from '@/components/DatatypeChakra';
import { GroupMonthlyRunsRow, TaskHistoryItem } from '@/hooks/taskQueries';
import { ETaskStatus } from '@/models/Instance.model';
import { IProject } from '@/models/Project.model';
import { IResource } from '@/models/Resource.model';
import { isResourceAdmin, isResourceOwner } from '@/features/Resources/ResourcesPage.helpers';
import { getId } from '@/utils/common';

type UserProjectBuckets = { iOwn: IProject[]; adminOf: IProject[]; memberOf: IProject[]; guestOf: IProject[] };

/** All of the user's projects once, most recently updated first. */
export function flattenUserProjects(buckets: UserProjectBuckets | undefined): IProject[] {
    if (!buckets) return [];
    const byId = new Map<string, IProject>();
    for (const project of [...buckets.iOwn, ...buckets.adminOf, ...buckets.memberOf, ...buckets.guestOf]) {
        if (project._id && !byId.has(project._id)) byId.set(project._id, project);
    }
    const updated = (project: IProject) => new Date(project.update_date || project.create_date || 0).valueOf();
    return [...byId.values()].sort((a, b) => updated(b) - updated(a));
}

/** The projects where the user is a member or guest but not the owner or an admin. */
export function memberOrGuestProjects(projects: IProject[], userId: string | undefined): IProject[] {
    if (!userId) return [];
    return projects.filter(
        (project) =>
            project.user_id !== userId &&
            !(project.admins ?? []).includes(userId) &&
            ((project.members ?? []).includes(userId) || (project.guests ?? []).includes(userId))
    );
}

export interface ProjectTotals {
    projects: number;
    size: number;
    datasets: number;
    subjects: number;
    computeHours: number;
}

const MS_PER_HOUR = 3_600_000;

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

export interface DatatypeTotal {
    datatypeId: string;
    size: number;
    count: number;
    subjects: number;
    projects: number;
}

/** Size, dataset count and subjects per datatype across projects, largest first. */
export function summarizeDatatypes(projects: IProject[]): DatatypeTotal[] {
    const byType = new Map<string, DatatypeTotal>();
    for (const project of projects) {
        for (const detail of project.stats?.datasets?.datatypes_detail ?? []) {
            const datatypeId = getId(detail.type);
            if (!datatypeId) continue;
            const total = byType.get(datatypeId) ?? { datatypeId, size: 0, count: 0, subjects: 0, projects: 0 };
            total.size += detail.size ?? 0;
            total.count += detail.count ?? 0;
            total.subjects += detail.subject_count ?? 0;
            total.projects += 1;
            byType.set(datatypeId, total);
        }
    }
    return [...byType.values()].sort((a, b) => b.size - a.size || b.count - a.count);
}

export interface ResourceComputeTotal {
    resourceId: string;
    name: string;
    hours: number;
    runs: number;
}

/** Walltime hours and run counts per resource across projects (all time), most used first. */
export function summarizeComputeByResource(projects: IProject[]): ResourceComputeTotal[] {
    const byResource = new Map<string, ResourceComputeTotal>();
    for (const project of projects) {
        for (const resource of project.stats?.resources ?? []) {
            const resourceId = resource.resource_id ?? resource.name;
            if (!resourceId) continue;
            const total = byResource.get(resourceId) ?? {
                resourceId,
                name: resource.name ?? resourceId,
                hours: 0,
                runs: 0,
            };
            total.hours += (resource.total_walltime ?? 0) / MS_PER_HOUR;
            total.runs += resource.count ?? 0;
            byResource.set(resourceId, total);
        }
    }
    return [...byResource.values()].sort((a, b) => b.hours - a.hours);
}

const MS_PER_DAY = 86_400_000;

function monthKey(date: Date) {
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

function time(date: string | undefined) {
    const value = date ? new Date(date).valueOf() : NaN;
    return Number.isNaN(value) ? undefined : value;
}

/** When a task ended (finished or failed), or undefined while it is still requested or running. */
function endTime(task: TaskHistoryItem) {
    if (task.status === ETaskStatus.FINISHED) return time(task.finish_date);
    if (task.status === ETaskStatus.FAILED) return time(task.fail_date);
    return undefined;
}

export interface MonthlyRuns {
    month: string; // YYYY-MM (UTC)
    finished: number;
    failed: number;
    running: number; // requested or running now; only on the current month
}

/** Finished / failed runs per calendar month (by end date) for the last `months` months, oldest first. */
export function monthlyRuns(tasks: TaskHistoryItem[], now: Date, months = 12): MonthlyRuns[] {
    const rows = Array.from({ length: months }, (_, index) => ({
        month: monthKey(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (months - 1 - index), 1))),
        finished: 0,
        failed: 0,
        running: 0,
    }));
    const byMonth = new Map(rows.map((row) => [row.month, row]));
    for (const task of tasks) {
        if (task.status === ETaskStatus.REQUESTED || task.status === ETaskStatus.RUNNING) {
            rows[rows.length - 1].running += 1;
            continue;
        }
        const ended = endTime(task);
        const row = ended === undefined ? undefined : byMonth.get(monthKey(new Date(ended)));
        if (!row) continue;
        if (task.status === ETaskStatus.FINISHED) row.finished += 1;
        else row.failed += 1;
    }
    return rows;
}

/**
 * Monthly runs from amaretti's weekly counts (`saved`, which cover runs that ended before `computedDate`) plus the
 * runs in `recent` that ended since then, and those still requested or running.
 */
export function monthlyRunsWithSaved(
    saved: GroupMonthlyRunsRow[],
    computedDate: string,
    recent: TaskHistoryItem[],
    now: Date,
    months = 12
): MonthlyRuns[] {
    const after = new Date(computedDate).valueOf();
    const rows = monthlyRuns(
        recent.filter((task) => {
            const ended = endTime(task);
            return ended === undefined || ended >= after;
        }),
        now,
        months
    );
    const byMonth = new Map(rows.map((row) => [row.month, row]));
    for (const { month, finished, failed } of saved) {
        const row = byMonth.get(month);
        if (!row) continue;
        row.finished += finished;
        row.failed += failed;
    }
    return rows;
}

export interface WindowSummary {
    finished: number;
    failed: number;
    successRate: number | null; // percent, null without runs
    computeHours: number; // Σ(end − start) of runs that ended in the window
    previousRuns: number; // finished + failed in the window before
    previousComputeHours: number;
    dailyRuns: number[]; // runs ended per day, oldest first
    dailyHours: number[];
}

/** Runs and compute hours that ended in the last `days` days, compared with the `days` before. */
export function windowSummary(tasks: TaskHistoryItem[], now: Date, days = 30): WindowSummary {
    const end = now.valueOf();
    const start = end - days * MS_PER_DAY;
    const previousStart = start - days * MS_PER_DAY;
    const summary: WindowSummary = {
        finished: 0,
        failed: 0,
        successRate: null,
        computeHours: 0,
        previousRuns: 0,
        previousComputeHours: 0,
        dailyRuns: Array(days).fill(0),
        dailyHours: Array(days).fill(0),
    };
    for (const task of tasks) {
        const ended = endTime(task);
        if (ended === undefined || ended > end || ended < previousStart) continue;
        const started = time(task.start_date);
        const hours = started !== undefined && started <= ended ? (ended - started) / MS_PER_HOUR : 0;
        if (ended < start) {
            summary.previousRuns += 1;
            summary.previousComputeHours += hours;
            continue;
        }
        if (task.status === ETaskStatus.FINISHED) summary.finished += 1;
        else summary.failed += 1;
        summary.computeHours += hours;
        const day = Math.min(days - 1, Math.floor((ended - start) / MS_PER_DAY));
        summary.dailyRuns[day] += 1;
        summary.dailyHours[day] += hours;
    }
    const runs = summary.finished + summary.failed;
    summary.successRate = runs ? (summary.finished / runs) * 100 : null;
    return summary;
}

export interface FailureGroup {
    service: string;
    groupId: number | undefined;
    count: number;
    lastFailed: string;
}

/** Failed runs in the last `days` days grouped by app (service) and project, most recent first. */
export function recentFailures(tasks: TaskHistoryItem[], now: Date, days = 7): FailureGroup[] {
    const since = now.valueOf() - days * MS_PER_DAY;
    const groups = new Map<string, FailureGroup>();
    for (const task of tasks) {
        if (task.status !== ETaskStatus.FAILED || !task.service) continue;
        const failed = time(task.fail_date);
        if (failed === undefined || failed < since) continue;
        const key = `${task.service}|${task._group_id}`;
        const group = groups.get(key) ?? { service: task.service, groupId: task._group_id, count: 0, lastFailed: '' };
        group.count += 1;
        if (!group.lastFailed || failed > new Date(group.lastFailed).valueOf()) group.lastFailed = task.fail_date!;
        groups.set(key, group);
    }
    return [...groups.values()].sort((a, b) => new Date(b.lastFailed).valueOf() - new Date(a.lastFailed).valueOf());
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

/** "just now", "5 h ago", "3 days ago" */
export function timeAgo(date: string, now = Date.now()): string {
    const hours = Math.round((now - new Date(date).valueOf()) / MS_PER_HOUR);
    if (hours < 1) return 'just now';
    if (hours < 24) return `${hours} h ago`;
    const days = Math.round(hours / 24);
    return `${days} day${days === 1 ? '' : 's'} ago`;
}

export interface LatestRun {
    id: string;
    service: string;
    groupId: number | undefined;
    resourceId: string | undefined;
    status: 'finished' | 'failed';
    ended: string;
}

/** Runs that ended (finished or failed), most recent first. */
export function latestRuns(tasks: TaskHistoryItem[], limit = 20): LatestRun[] {
    const ended: LatestRun[] = [];
    for (const task of tasks) {
        const finished = task.status === ETaskStatus.FINISHED;
        const date = finished ? task.finish_date : task.status === ETaskStatus.FAILED ? task.fail_date : undefined;
        if (!date || !task.service) continue;
        ended.push({
            id: task._id ?? `${task.service}-${date}`,
            service: task.service,
            groupId: task._group_id,
            resourceId: task.resource_id,
            status: finished ? 'finished' : 'failed',
            ended: date,
        });
    }
    return ended.sort((a, b) => new Date(b.ended).valueOf() - new Date(a.ended).valueOf()).slice(0, limit);
}

/** Resources the user owns or administers, the most jobs run (all users, all time) first. */
export function ownedResources(resources: IResource[], userId: string | undefined): IResource[] {
    const jobs = (resource: IResource) => (resource.stats?.total?.finished ?? 0) + (resource.stats?.total?.failed ?? 0);
    return resources
        .filter((resource) => isResourceOwner(resource, userId) || isResourceAdmin(resource, userId))
        .sort((a, b) => jobs(b) - jobs(a));
}

/**
 * Resources a project can use: those enabled for its group, plus any it has run on (public ones included),
 * the most runs by this project (all time) first, then by name.
 */
export function projectResources(resources: IResource[], project: IProject): IResource[] {
    const runsById = new Map(summarizeComputeByResource([project]).map((total) => [total.resourceId, total.runs]));
    const runs = (resource: IResource) => (resource._id ? runsById.get(resource._id) ?? 0 : 0);
    return resources
        .filter(
            (resource) =>
                (resource.gids ?? []).includes(project.group_id) || (!!resource._id && runsById.has(resource._id))
        )
        .sort((a, b) => runs(b) - runs(a) || (a.name ?? '').localeCompare(b.name ?? ''));
}

export interface AppRuns {
    service: string; // the App's repository: how amaretti records the App on a run
    months: number[]; // runs ended per calendar month (UTC), oldest first
    finished: number;
    failed: number;
    successRate: number | null; // percent, null without ended runs
}

/** Runs per App that ended in the last `months` calendar months (UTC), the most runs first. */
export function appRunsByMonth(tasks: TaskHistoryItem[], now: Date, months = 12): AppRuns[] {
    const keys = Array.from({ length: months }, (_, index) =>
        monthKey(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (months - 1 - index), 1)))
    );
    const indexByMonth = new Map(keys.map((key, index) => [key, index]));
    const byService = new Map<string, AppRuns>();
    for (const task of tasks) {
        const ended = endTime(task);
        const index = ended === undefined ? undefined : indexByMonth.get(monthKey(new Date(ended)));
        if (index === undefined || !task.service) continue;
        const app = byService.get(task.service) ?? {
            service: task.service,
            months: Array(months).fill(0),
            finished: 0,
            failed: 0,
            successRate: null,
        };
        app.months[index] += 1;
        if (task.status === ETaskStatus.FINISHED) app.finished += 1;
        else app.failed += 1;
        byService.set(task.service, app);
    }
    return [...byService.values()]
        .map((app) => ({ ...app, successRate: (app.finished / (app.finished + app.failed)) * 100 }))
        .sort((a, b) => b.finished + b.failed - (a.finished + a.failed) || a.service.localeCompare(b.service));
}

export interface ResourceRuns {
    resourceId: string;
    weekly: number[]; // runs ended per week, oldest first
    running: number; // requested or running now
}

/** Runs per resource: those that ended in each of the last `weeks` weeks, and those requested or running now. */
export function runsByResource(tasks: TaskHistoryItem[], now: Date, weeks = 8): ResourceRuns[] {
    const start = now.valueOf() - weeks * 7 * MS_PER_DAY;
    const byResource = new Map<string, ResourceRuns>();
    for (const task of tasks) {
        if (!task.resource_id) continue;
        const resource = byResource.get(task.resource_id) ?? {
            resourceId: task.resource_id,
            weekly: Array(weeks).fill(0),
            running: 0,
        };
        byResource.set(task.resource_id, resource);
        if (task.status === ETaskStatus.REQUESTED || task.status === ETaskStatus.RUNNING) {
            resource.running += 1;
            continue;
        }
        const ended = endTime(task);
        if (ended === undefined || ended < start || ended > now.valueOf()) continue;
        resource.weekly[Math.min(weeks - 1, Math.floor((ended - start) / (7 * MS_PER_DAY)))] += 1;
    }
    return [...byResource.values()];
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
    /** one project's dashboard: its name is already on the page, so the rows leave it out */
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
        title: `${resource.name ?? 'A resource'} is down`,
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

export interface LatestRunRow extends LatestRun {
    appName: string;
    project: IProject | undefined;
    resourceName: string;
}

/** Latest runs with the names the dashboard shows: the app (or its repository), the project and the resource. */
export function describeLatestRuns(
    latest: LatestRun[],
    projects: IProject[],
    apps: { github?: string; name?: string }[],
    resources: { _id?: string; name?: string }[]
): LatestRunRow[] {
    const projectByGroup = new Map(projects.map((project) => [project.group_id, project]));
    return latest.map((run) => ({
        ...run,
        appName: apps.find((app) => app.github === run.service)?.name ?? run.service.split('/').pop() ?? run.service,
        project: run.groupId === undefined ? undefined : projectByGroup.get(run.groupId),
        resourceName: resources.find((resource) => resource._id === run.resourceId)?.name ?? '',
    }));
}

export interface DatatypeShare {
    label: string;
    share: number; // 0..1 of the total size
    color: string;
}

/** Share of the total size per datatype: the largest `limit` by name (or id), the rest as one "other datatypes" part. */
export function datatypeShares(
    datatypes: DatatypeTotal[],
    nameOf: (datatypeId: string) => string | undefined,
    limit = 6
): DatatypeShare[] {
    const total = datatypes.reduce((sum, datatype) => sum + datatype.size, 0);
    if (!total) return [];
    const rest = datatypes.slice(limit).reduce((sum, datatype) => sum + datatype.size, 0);
    return [
        ...datatypes.slice(0, limit).map((datatype) => {
            const name = nameOf(datatype.datatypeId) ?? datatype.datatypeId;
            return { label: name, share: datatype.size / total, color: legacyBrainlifeStringToColor(name) };
        }),
        ...(rest ? [{ label: 'other datatypes', share: rest / total, color: 'text.disabled' }] : []),
    ];
}

/** Questions offered under the SKAI bar: the latest failure first, then general ones. */
export function skaiSuggestions(latestFailedApp: string | undefined): string[] {
    return [
        latestFailedApp ? `Why did ${latestFailedApp} fail this week?` : 'Did any of my runs fail this week?',
        'Summarize my runs this month',
        'Which datatypes take the most space in my projects?',
    ];
}
