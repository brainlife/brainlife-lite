import { IApp } from '@/domains/app/App.model';
import { IProject } from '@/domains/project/Project.model';
import { Sheet } from '@/lib/xlsx.helpers';
import { IResource } from '@/domains/resource/Resource.model';
import { AttentionItem, ProjectTotals } from '../Hub.helpers';
import { LatestRunRow, MonthlyRuns, WindowSummary } from '@/domains/task/TaskRuns.helpers';
import { DatatypeTotal } from '@/domains/datatype/Datatype.helpers';
import { ResourceComputeTotal } from '@/domains/resource/Resource.helpers';

export interface DashboardWorkbookData {
    totals: ProjectTotals;
    last30: WindowSummary;
    publications: number;
    months: MonthlyRuns[];
    attention: AttentionItem[];
    datatypes: DatatypeTotal[];
    datatypeName: (datatypeId: string) => string;
    compute: ResourceComputeTotal[];
    resourcesById: Map<string | undefined, { status?: string; lastok_date?: string }>;
    apps: IApp[];
    appUsageMonths: { runs: number }[][]; // for the first apps only; the others have no usage loaded
    projects: IProject[];
    latestRuns: LatestRunRow[];
    managedResources: { resource: IResource; role: 'owner' | 'admin' | 'user' }[];
}

const tenths = (value: number) => Math.round(value * 10) / 10;

/** The dashboard download: one sheet per panel, in the page's order. */
export function buildDashboardSheets(data: DashboardWorkbookData): Sheet[] {
    const { totals, last30 } = data;
    return [
        {
            name: 'Summary',
            header: ['metric', 'value'],
            rows: [
                ['projects', totals.projects],
                ['data_bytes', totals.size],
                ['datasets', totals.datasets],
                ['subjects', totals.subjects],
                ['runs_last_30_days', last30.finished + last30.failed],
                ['runs_finished_last_30_days', last30.finished],
                ['runs_failed_last_30_days', last30.failed],
                ['runs_previous_30_days', last30.previousRuns],
                ['compute_hours_last_30_days', tenths(last30.computeHours)],
                ['compute_hours_previous_30_days', tenths(last30.previousComputeHours)],
                ['compute_hours_all_time', tenths(totals.computeHours)],
                ['publications', data.publications],
            ],
        },
        {
            name: 'Runs per month',
            header: ['month', 'finished', 'failed', 'running_now'],
            rows: data.months.map((month) => [month.month, month.finished, month.failed, month.running]),
        },
        {
            name: 'Needs attention',
            header: ['severity', 'item', 'detail', 'link'],
            rows: data.attention.map((item) => [item.severity, item.title, item.detail, item.to]),
        },
        {
            name: 'Projects',
            header: [
                'project',
                'project_id',
                'access',
                'size_bytes',
                'datasets',
                'subjects',
                'finished',
                'failed',
                'running',
                'updated',
            ],
            rows: data.projects.map((project) => [
                project.name,
                project._id,
                project.access,
                project.stats?.datasets?.size,
                project.stats?.datasets?.count,
                project.stats?.datasets?.subject_count,
                project.stats?.instances?.finished,
                project.stats?.instances?.failed,
                project.stats?.instances?.running,
                project.update_date ?? project.create_date,
            ]),
        },
        {
            name: 'Latest runs',
            header: ['status', 'app', 'service', 'project', 'resource', 'ended'],
            rows: data.latestRuns.map((run) => [
                run.status,
                run.appName,
                run.service,
                run.project?.name ?? '',
                run.resourceName,
                run.ended,
            ]),
        },
        {
            name: 'Data by datatype',
            header: ['datatype', 'datatype_id', 'size_bytes', 'datasets', 'subjects', 'projects'],
            rows: data.datatypes.map((total) => [
                data.datatypeName(total.datatypeId),
                total.datatypeId,
                total.size,
                total.count,
                total.subjects,
                total.projects,
            ]),
        },
        {
            name: 'Compute by resource',
            header: ['resource', 'resource_id', 'hours_all_time', 'runs', 'status', 'last_ok'],
            rows: data.compute.map((total) => {
                const resource = data.resourcesById.get(total.resourceId);
                return [
                    total.name,
                    total.resourceId,
                    tenths(total.hours),
                    total.runs,
                    resource?.status ?? '',
                    resource?.lastok_date ?? '',
                ];
            }),
        },
        {
            name: 'Apps you maintain',
            header: ['app', 'github', 'users', 'success_rate', 'runs_last_12_months'],
            rows: data.apps.map((app, index) => [
                app.name,
                app.github,
                app.stats?.users,
                app.stats?.success_rate,
                index < data.appUsageMonths.length
                    ? data.appUsageMonths[index].reduce((sum, month) => sum + month.runs, 0)
                    : '',
            ]),
        },
        {
            name: 'Resources you manage',
            header: [
                'resource',
                'resource_id',
                'role',
                'status',
                'last_ok',
                'jobs_finished',
                'jobs_failed',
                'jobs_running',
            ],
            rows: data.managedResources.map(({ resource, role }) => [
                resource.name,
                resource._id,
                role,
                resource.status,
                resource.lastok_date,
                resource.stats?.total?.finished,
                resource.stats?.total?.failed,
                resource.stats?.total?.running,
            ]),
        },
    ];
}
