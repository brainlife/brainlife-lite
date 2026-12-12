import { ETaskStatus, IInstance } from '@/domains/instance/Instance.model';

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

/** Filter UI state mapped to Amaretti instance/task find params. */
export type ProcessesTableFiltersState = {
    status?: string;
    process?: string;
    app?: string;
    // resource?: string;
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
