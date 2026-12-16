import { ETaskStatus } from '@/domains/task/Task.model';
import { IInstance } from '@/domains/instance/Instance.model';
import { ProcessesTableFiltersState } from '@/app/ProjectProcessingNavigationContext.helpers';

export type ProcessesTableAppPreview = {
    name: string;
    service: string;
    status: ETaskStatus;
    taskId?: string;
};

/** One table row = one Amaretti instance (automation or custom). */
export type ProcessesTableRow = {
    instance: IInstance;
    apps: ProcessesTableAppPreview[];
    appNames: string[];
};

export type ProcessesTableFilterOptions = {
    statuses: { status: string; count: number }[];
    apps: string[];
    names: string[];
    // resources: string[];
};

export const EMPTY_PROCESSES_TABLE_FILTERS: ProcessesTableFiltersState = {};

/** Columns kept when the side panel is open (plus select for bulk actions). */
const SIDE_PANEL_VISIBLE_COLUMNS = new Set(['select', 'automation', 'Status', 'Process Name', 'App']);

export function isProcessesTableColumnVisible(columnId: string, options: { isSidePanelOpen: boolean }): boolean {
    if (options.isSidePanelOpen) {
        return SIDE_PANEL_VISIBLE_COLUMNS.has(columnId);
    }

    return true;
}
