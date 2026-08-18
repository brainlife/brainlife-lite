import { AMARETTI_UNBOUNDED_LIMIT, PRIMARY_SERVICES_ONLY_QUERY_FILTER } from '@/hooks/taskQueries';
import { ETaskStatus, IInstance, ITask } from '@/models/Instance.model';
import { IProjectInstance } from '@/models/Project.model';
import { SortingState } from '@tanstack/react-table';
import { ProcessesTableAppPreview, ProcessesTableFiltersState, ProcessesTableRow } from './processesTable.types';

const COLUMN_SORT_FIELD: Record<string, string> = {
    Status: 'status',
    'Subject / Session': 'config.rule_subject config.rule_session',
    'Start Date': 'create_date',
    'Last Updated': 'update_date',
};

export function formatSubjectSession(subject: string, session?: string) {
    return session ? `${subject} / ${session}` : subject;
}

const DISTINCT_OPTION_LIMIT = 100;

export function buildDistinctFilterOptions(values: string[], selected?: string): string[] {
    const options = [...values].sort((left, right) =>
        left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' })
    );
    if (selected && !options.includes(selected)) {
        options.unshift(selected);
    }
    return options;
}

export function filterDistinctOptions(options: string[], inputValue: string): string[] {
    const query = inputValue.trim();
    const lowerQuery = query.toLowerCase();
    const matching = query ? options.filter((value) => value.toLowerCase().includes(lowerQuery)) : options;
    const limited = matching.slice(0, DISTINCT_OPTION_LIMIT);
    if (query && !limited.some((value) => value.toLowerCase() === lowerQuery)) {
        return [query, ...limited];
    }
    return limited;
}

function valuesMatching(values: string[], query: string): string[] {
    const lowerQuery = query.toLowerCase();
    return values.filter((value) => value.toLowerCase().includes(lowerQuery));
}

export function buildDistinctFieldInstanceFind(
    field: 'config.rule_subject' | 'config.rule_session',
    value: string,
    distinctValues: string[]
): Record<string, unknown> {
    const trimmed = value.trim();
    if (!trimmed) return {};
    if (distinctValues.includes(trimmed)) {
        return { [field]: trimmed };
    }
    const matching = valuesMatching(distinctValues, trimmed);
    if (matching.length > 0) {
        return { [field]: { $in: matching } };
    }
    return { [field]: trimmed };
}

const INSTANCE_STATUS_COUNT_KEYS: (keyof IProjectInstance)[] = [
    'requested',
    'running',
    'failed',
    'finished',
    'stopped',
];

export type ProcessesTableStatusOption = {
    status: string;
    count: number;
};

export function statusOptionsFromProjectStats(
    instancesStats: IProjectInstance | null | undefined,
    selectedStatus?: string
): ProcessesTableStatusOption[] {
    const options: ProcessesTableStatusOption[] = INSTANCE_STATUS_COUNT_KEYS.filter(
        (status) => (instancesStats?.[status] ?? 0) > 0
    ).map((status) => ({
        status,
        count: instancesStats?.[status] ?? 0,
    }));

    if (selectedStatus && !options.some((option) => option.status === selectedStatus)) {
        options.push({
            status: selectedStatus,
            count: instancesStats?.[selectedStatus as keyof IProjectInstance] ?? 0,
        });
    }

    return options;
}

/** True when a filter can only be resolved by querying tasks for matching instance ids. */
export function processesTableNeedsTaskInstanceIdQuery(filters: ProcessesTableFiltersState): boolean {
    return Boolean(filters.resource);
}

export function buildProcessesTaskInstanceIdFind(
    groupId: number,
    filters: ProcessesTableFiltersState,
    resourceId?: string
): Record<string, unknown> {
    const find: Record<string, unknown> = {
        _group_id: groupId,
        status: { $ne: ETaskStatus.REMOVED },
        service: { ...PRIMARY_SERVICES_ONLY_QUERY_FILTER },
    };

    if (filters.status) {
        find.status = filters.status;
    }
    if (resourceId) {
        find.resource_id = resourceId;
    }

    return find;
}

export function buildProcessesInstanceFind(
    filters: ProcessesTableFiltersState,
    instanceIdsFromTasks?: string[],
    subjects: string[] = [],
    sessions: string[] = []
): Record<string, unknown> {
    const find: Record<string, unknown> = {
        'config.rule_subject': { $exists: true },
    };

    if (instanceIdsFromTasks) {
        find._id = { $in: instanceIdsFromTasks };
    }

    if (filters.status && !instanceIdsFromTasks) {
        find.status = filters.status;
    }

    if (filters.subject) {
        Object.assign(find, buildDistinctFieldInstanceFind('config.rule_subject', filters.subject, subjects));
    }
    if (filters.session) {
        Object.assign(find, buildDistinctFieldInstanceFind('config.rule_session', filters.session, sessions));
    }
    if (filters.app) {
        find['config.summary.service'] = { $in: [filters.app] };
    }

    return find;
}

export function processesTableSortToAmaretti(sorting: SortingState): string {
    const primary = sorting[0];
    if (!primary) return '-update_date';

    const field = COLUMN_SORT_FIELD[primary.id];
    if (!field) return '-update_date';

    if (primary.desc) {
        return field
            .split(' ')
            .map((part) => (part.startsWith('-') ? part : `-${part}`))
            .join(' ');
    }
    return field;
}

export function uniqueInstanceIdsFromTasks(tasks: Array<{ instance_id?: string }>): string[] {
    return Array.from(new Set(tasks.map((task) => task.instance_id).filter((id): id is string => !!id)));
}

export const PROCESSES_TASK_INSTANCE_ID_QUERY = {
    select: 'instance_id',
    limit: AMARETTI_UNBOUNDED_LIMIT,
} as const;

function uniqueNonEmpty(values: Array<string | undefined | null>): string[] {
    return Array.from(new Set(values.filter((value): value is string => !!value)));
}

function appsFromSummary(instance: IInstance): ProcessesTableAppPreview[] {
    return (instance.config?.summary ?? [])
        .filter((entry) => !!entry.name)
        .map((entry) => ({
            name: entry.name as string,
            status: (entry.status as ETaskStatus | undefined) ?? ETaskStatus.UNKNOWN,
        }));
}

function appsFromTasks(tasks: ITask[]): ProcessesTableAppPreview[] {
    return tasks
        .filter((task) => !!task.name)
        .map((task) => ({
            name: task.name as string,
            status: (task.status as ETaskStatus | undefined) ?? ETaskStatus.UNKNOWN,
        }));
}

export function buildProcessesTableRow(
    instance: IInstance,
    tasks: ITask[],
    rulesById: Map<string, string>,
    resourceNameById: Map<string, string>
): ProcessesTableRow {
    const subject = instance.config?.rule_subject ?? '';
    const session = instance.config?.rule_session;
    const subjectSession = formatSubjectSession(subject, session);

    const apps = tasks.length > 0 ? appsFromTasks(tasks) : appsFromSummary(instance);
    const appNames = uniqueNonEmpty(apps.map((app) => app.name));
    const ruleIds = uniqueNonEmpty(tasks.map((task) => task.config?._rule?.id));
    const ruleLabels = ruleIds.map((ruleId) => rulesById.get(ruleId) ?? ruleId);
    const resourceIds = uniqueNonEmpty(tasks.map((task) => task.resource_id));
    const resourceNames = resourceIds.map((resourceId) => resourceNameById.get(resourceId) ?? resourceId);

    return {
        instance,
        subjectSession,
        apps,
        appNames,
        ruleIds,
        ruleLabels,
        resourceIds,
        resourceNames,
    };
}
