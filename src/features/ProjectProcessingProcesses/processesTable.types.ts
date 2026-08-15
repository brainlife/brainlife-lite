import { ETaskStatus, IInstance } from '@/models/Instance.model';

export type ProcessesTableAppPreview = {
    name: string;
    status: ETaskStatus;
};

/** One table row = one Amaretti instance (pipeline / automation). */
export type ProcessesTableRow = {
    instance: IInstance;
    subjectSession: string;
    apps: ProcessesTableAppPreview[];
    appNames: string[];
    ruleIds: string[];
    ruleLabels: string[];
    resourceIds: string[];
    resourceNames: string[];
};

/** Filter UI state — later mapped to Amaretti/Warehouse HTTP query params. */
export type ProcessesTableFiltersState = {
    status?: string;
    subjectSession?: string;
    ruleId?: string;
    app?: string;
    resource?: string;
};

export const EMPTY_PROCESSES_TABLE_FILTERS: ProcessesTableFiltersState = {};

const GROUPED_HIDDEN_COLUMNS = new Set(['Rule', 'Resource']);

/** Columns kept when the side panel is open (plus select for bulk actions). */
const SIDE_PANEL_VISIBLE_COLUMNS = new Set(['select', 'automation', 'Status', 'Subject / Session', 'App']);

export function isProcessesTableColumnVisible(
    columnId: string,
    options: { isGrouped: boolean; isSidePanelOpen: boolean }
): boolean {
    if (options.isSidePanelOpen) {
        return SIDE_PANEL_VISIBLE_COLUMNS.has(columnId);
    }
    if (options.isGrouped && GROUPED_HIDDEN_COLUMNS.has(columnId)) {
        return false;
    }
    return true;
}
