import { appBranchKey } from '@/domains/app/appQueries';
import { ETaskStatus } from './Task.model';
import { IProject } from '@/domains/project/Project.model';
import { GroupMonthlyRunsRow, TaskHistoryItem } from '@/domains/task/taskQueries';
import { MS_PER_HOUR } from '@/lib/durations';
import { percentChange } from '@/lib/percentChange';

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

export function bidsAppRuns(tasks: TaskHistoryItem[], now: Date, bidsAppBranches: string[], days = 30): number {
    if (!bidsAppBranches.length) return 0;
    const branches = new Set(bidsAppBranches);
    const { finished, failed } = windowSummary(
        tasks.filter((task) => branches.has(appBranchKey(task.service, task.service_branch))),
        now,
        days
    );
    return finished + failed;
}

export function runsByKind(totalRuns: number, bidsAppRunCount: number) {
    if (!bidsAppRunCount) return '';
    return `${(totalRuns - bidsAppRunCount).toLocaleString()} brainlife Apps · ${bidsAppRunCount.toLocaleString()} BIDS Apps · `;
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
        dailyRuns: Array<number>(days).fill(0),
        dailyHours: Array<number>(days).fill(0),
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
        let date: string | undefined;
        if (finished) date = task.finish_date;
        else if (task.status === ETaskStatus.FAILED) date = task.fail_date;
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

export interface AppRuns {
    service: string;
    months: number[];
    finished: number;
    failed: number;
    successRate: number | null;
}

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
            months: Array<number>(months).fill(0),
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
    weekly: number[];
    running: number;
}

export function runsByResource(tasks: TaskHistoryItem[], now: Date, weeks = 8): ResourceRuns[] {
    const start = now.valueOf() - weeks * 7 * MS_PER_DAY;
    const byResource = new Map<string, ResourceRuns>();
    for (const task of tasks) {
        if (!task.resource_id) continue;
        const resource = byResource.get(task.resource_id) ?? {
            resourceId: task.resource_id,
            weekly: Array<number>(weeks).fill(0),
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

const signed = (percent: number) => `${percent > 0 ? '+' : ''}${percent}%`;

export function runsTileDetail(last30: WindowSummary, bidsAppRunCount: number): string {
    if (last30.successRate === null) return 'no runs ended';
    const runs = last30.finished + last30.failed;
    const runsChange = percentChange(runs, last30.previousRuns);
    return `${runsByKind(runs, bidsAppRunCount)}${last30.successRate.toFixed(1)}% succeeded · ${last30.failed.toLocaleString()} failed${runsChange === null ? '' : ` · ${signed(runsChange)}`}`;
}

export function computeTileDetail(last30: WindowSummary): string {
    const hoursChange = percentChange(last30.computeHours, last30.previousComputeHours);
    return hoursChange === null ? 'no earlier runs to compare' : `${signed(hoursChange)} vs previous 30 days`;
}
