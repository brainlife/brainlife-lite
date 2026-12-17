import prettyBytes from 'pretty-bytes';
import { chartColors } from '@/app/theme';
import { legacyBrainlifeStringToColor } from '@/domains/datatype/datatypeDisplay';
import { statusColors } from '@/domains/task/Task.consts';
import type {
    IOrganizationMetrics,
    IPipelineStepStatus,
    IOrganizationSummaryRow,
    OrganizationKind,
} from '@/domains/organization/organizationQueries';

export interface Share {
    label: string;
    share: number;
    color: string;
}

export interface OverviewTile {
    label: string;
    value: string;
    detail: string;
    breakdown?: Share[];
    color: string;
}

const QUEUED_COLOR = '#8f99a5';
const n = (value: number) => value.toLocaleString();

/** Parts of a whole as shares, dropping empty parts; [] when everything is zero. */
export function shares(parts: { label: string; value: number; color: string }[]): Share[] {
    const total = parts.reduce((sum, part) => sum + part.value, 0);
    if (!total) return [];
    return parts
        .filter((part) => part.value > 0)
        .map((part) => ({ label: part.label, share: part.value / total, color: part.color }));
}

export function sessionShares(sessions: IOrganizationMetrics['sessions']): Share[] {
    return shares([
        { label: 'passed', value: sessions.passed, color: statusColors.success },
        { label: 'accepted', value: sessions.accepted, color: '#9cc9a3' },
        { label: 'flagged', value: sessions.flagged, color: chartColors[2] },
        { label: 'rejected', value: sessions.rejected, color: statusColors.failure },
    ]);
}

/** A pipeline step's tasks as a bar: done, running, waiting, failed. */
export function stepShares(step: IPipelineStepStatus): Share[] {
    return shares([
        { label: 'done', value: step.done, color: statusColors.success },
        { label: 'running', value: step.running, color: statusColors.running },
        { label: 'waiting', value: step.waiting, color: QUEUED_COLOR },
        { label: 'failed', value: step.failed, color: statusColors.failure },
    ]);
}

/** "120 done · 3 running · 2 failed"; "nothing to process yet" before the first task */
export function stepText(step: IPipelineStepStatus): string {
    const parts = (['done', 'running', 'waiting', 'failed'] as const)
        .filter((k) => step[k] > 0)
        .map((k) => `${n(step[k])} ${k}`);
    return parts.length ? parts.join(' · ') : 'nothing to process yet';
}

/** "12 sessions · 1 flagged", or "no sessions yet" */
export function sessionsText(sessions: IOrganizationMetrics['sessions']): string {
    if (!sessions.total) return 'no sessions yet';
    const parts = [`${n(sessions.total)} ${sessions.total === 1 ? 'session' : 'sessions'}`];
    if (sessions.flagged) parts.push(`${n(sessions.flagged)} flagged`);
    if (sessions.rejected) parts.push(`${n(sessions.rejected)} rejected`);
    return parts.join(' · ');
}

/** The five headline tiles: projects, scan sessions, storage, compute, processes. */
export function overviewTiles(
    totals: IOrganizationMetrics,
    kind: OrganizationKind,
    labCount: number,
    directProjects = 0
): OverviewTile[] {
    const { sessions, datasets, jobs } = totals;
    const passed = sessions.passed + sessions.accepted;
    const subjects = `${n(datasets.subjects_summed)} ${datasets.subjects_summed === 1 ? 'subject' : 'subjects'}`;
    return [
        {
            label: kind === 'center' ? 'Labs and projects' : 'Projects',
            value: n(totals.projects),
            detail:
                kind === 'center'
                    ? `in ${n(labCount)} ${labCount === 1 ? 'lab' : 'labs'}${directProjects ? ` · ${n(directProjects)} filed directly` : ''}`
                    : `${n(totals.visit_types.total)} visit types`,
            color: chartColors[0],
        },
        {
            label: 'Scan sessions checked',
            value: n(sessions.total),
            detail: sessions.total
                ? `${n(passed)} passed · ${n(sessions.flagged)} flagged${sessions.rejected ? ` · ${n(sessions.rejected)} rejected` : ''}`
                : 'no sessions checked yet',
            breakdown: sessionShares(sessions),
            color: statusColors.success,
        },
        {
            label: 'Storage',
            value: prettyBytes(datasets.size),
            detail: `${n(datasets.count)} datasets · ${subjects}`,
            breakdown: shares(
                datasets.datatypes.slice(0, 6).map((d) => ({
                    label: d.datatype,
                    value: d.size,
                    color: legacyBrainlifeStringToColor(d.datatype),
                }))
            ),
            color: statusColors.running,
        },
        {
            label: 'Compute',
            value: `${n(totals.compute_hours)} h`,
            detail: `${n(totals.app_runs.total)} App runs · ${n(totals.compute_by_resource.length)} ${
                totals.compute_by_resource.length === 1 ? 'resource' : 'resources'
            }`,
            breakdown: shares(
                totals.compute_by_resource.map((r, i) => ({
                    label: `${r.name} · ${n(r.hours)} h`,
                    value: r.hours,
                    color: chartColors[i % chartColors.length],
                }))
            ),
            color: statusColors.running,
        },
        {
            label: 'Jobs running',
            value: n(jobs.running),
            detail: `${n(jobs.failed)} failed · ${n(jobs.requested)} waiting · ${n(jobs.finished)} done`,
            breakdown: shares([
                { label: 'done', value: jobs.finished, color: statusColors.success },
                { label: 'running', value: jobs.running, color: statusColors.running },
                { label: 'waiting', value: jobs.requested, color: QUEUED_COLOR },
                { label: 'failed', value: jobs.failed, color: statusColors.failure },
            ]),
            color: statusColors.running,
        },
    ];
}

/** A lab row opens the lab's page; a project row opens the project. */
export function rowPath(row: Pick<IOrganizationSummaryRow, 'kind' | 'id'>): string {
    return row.kind === 'lab' ? `/organizations/${row.id}` : `/projects/${row.id}`;
}

export type Severity = 'error' | 'warning' | 'info';

export interface AttentionItem {
    key: string;
    severity: Severity;
    title: string;
    detail: string;
    to: string;
}

const RANK: Record<Severity, number> = { error: 0, warning: 1, info: 2 };

/** One line per lab or project that needs a look: failed jobs, flagged sessions, visit types on an older protocol. */
export function attentionItems(rows: IOrganizationSummaryRow[]): AttentionItem[] {
    const items: AttentionItem[] = [];
    for (const row of rows) {
        const reasons: { severity: Severity; text: string }[] = [];
        if (row.jobs.failed)
            reasons.push({
                severity: 'error',
                text: `${n(row.jobs.failed)} failed ${row.jobs.failed === 1 ? 'job' : 'jobs'}`,
            });
        if (row.sessions.flagged) {
            reasons.push({
                severity: 'warning',
                text: `${n(row.sessions.flagged)} flagged ${row.sessions.flagged === 1 ? 'session' : 'sessions'} to review`,
            });
        }
        const failedSteps = (row.pipelines ?? []).reduce(
            (sum, pl) => sum + pl.steps.reduce((t, st) => t + st.failed, 0),
            0
        );
        if (failedSteps) {
            reasons.push({
                severity: 'error',
                text: `${n(failedSteps)} failed standard pipeline ${failedSteps === 1 ? 'task' : 'tasks'}`,
            });
        }
        if (row.visit_types.older) {
            const word = row.visit_types.older === 1 ? 'visit type' : 'visit types';
            reasons.push({
                severity: 'info',
                text: `${n(row.visit_types.older)} ${word} on an older protocol version`,
            });
        }
        if (!reasons.length) continue;
        items.push({
            key: `${row.kind}-${row.id}`,
            severity: reasons.reduce(
                (worst, r) => (RANK[r.severity] < RANK[worst] ? r.severity : worst),
                'info' as Severity
            ),
            title: row.name,
            detail: reasons.map((r) => r.text).join(' · '),
            to: rowPath(row),
        });
    }
    return items.sort((a, b) => RANK[a.severity] - RANK[b.severity] || a.title.localeCompare(b.title));
}

export type RowSort = 'name' | 'sessions' | 'flagged' | 'storage' | 'compute' | 'last';

const SORT_VALUE: Record<Exclude<RowSort, 'name'>, (row: IOrganizationSummaryRow) => number> = {
    sessions: (row) => row.sessions.total,
    flagged: (row) => row.sessions.flagged,
    storage: (row) => row.datasets.size,
    compute: (row) => row.compute_hours,
    last: (row) => (row.last_session ? Date.parse(row.last_session) : -1),
};

/** Name sorts A to Z; every number sorts largest first; ties fall back to the name. */
export function sortRows(rows: IOrganizationSummaryRow[], sort: RowSort): IOrganizationSummaryRow[] {
    const byName = (a: IOrganizationSummaryRow, b: IOrganizationSummaryRow) => a.name.localeCompare(b.name);
    if (sort === 'name') return [...rows].sort(byName);
    const value = SORT_VALUE[sort];
    return [...rows].sort((a, b) => value(b) - value(a) || byName(a, b));
}
