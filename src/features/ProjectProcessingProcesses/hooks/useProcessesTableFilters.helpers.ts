import { ETaskStatus } from '@/domains/task/Task.model';
import { IInstance } from '@/domains/instance/Instance.model';
import { escapeRegExp } from '@/lib/escapeRegExp';
import { ProcessesTableAppPreview, ProcessesTableRow } from '../processesTable.types';
import { ProcessesTableFiltersState } from '@/app/ProjectProcessingNavigationContext.helpers';

export function buildDistinctFilterOptions(values: string[], selected?: string): string[] {
    const options = [...new Set(values)].sort((left, right) =>
        left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' })
    );
    if (selected && !options.includes(selected)) {
        options.unshift(selected);
    }
    return options;
}

function partialMatchFilter(value: string) {
    return { $regex: escapeRegExp(value), $options: 'i' };
}

/** Maps processes-table filters to an Amaretti instance `find` query (see {@link IInstance}). */
export function buildProcessesInstanceFind(filters: ProcessesTableFiltersState): Record<string, unknown> {
    const find: Record<string, unknown> = {};

    if (filters.status) {
        find.status = filters.status;
    }

    const process = filters.process?.trim();
    if (process) {
        find.desc = partialMatchFilter(process);
    }

    const app = filters.app?.trim();
    if (app) {
        // `config.summary` is an array; dot notation matches any element's `service`.
        find['config.summary.service'] = app;
    }

    return find;
}

function uniqueNonEmpty(values: Array<string | undefined | null>): string[] {
    return Array.from(new Set(values.filter((value): value is string => !!value)));
}

export function appTasksFromSummary(instance: IInstance): ProcessesTableAppPreview[] {
    return (instance.config?.summary ?? [])
        .filter((entry) => !!entry.service)
        .map((entry) => ({
            name: entry.name as string,
            service: entry.service as string,
            status: entry.status as ETaskStatus,
            taskId: entry.task_id,
        }));
}

export function buildProcessesTableRow(instance: IInstance): ProcessesTableRow {
    const apps = appTasksFromSummary(instance);
    const appNames = uniqueNonEmpty(apps.map((app) => app.name));

    return {
        instance,
        apps,
        appNames,
    };
}
