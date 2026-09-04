import { ProcessesTableFiltersState } from '@/features/ProjectProcessingProcesses/processesTable.types';
import { matchPath } from 'react-router-dom';

export type ProcessingView = 'summary' | 'pipeline' | 'processes';

export type ProcessingPipelineModalView = 'list' | 'summary' | 'edit';

export type PipelineModalSelection = {
    ruleId: string;
    view: ProcessingPipelineModalView;
};

// Pipeline modal related params with "pipeline_" prefix
export const PIPELINE_RULE_ID_PARAM = 'pipeline_ruleId';
export const PIPELINE_VIEW_PARAM = 'pipeline_view';
export const PIPELINE_MODAL_PARAM_KEYS = [PIPELINE_RULE_ID_PARAM, PIPELINE_VIEW_PARAM] as const;

// Processes table related params with "processtable_" prefix
export const PROCESSES_FILTER_PARAMS = {
    status: 'processtable_status',
    process: 'processtable_process',
    app: 'processtable_app',
    resource: 'processtable_resource',
} as const;

const PROCESSES_FILTER_STATE_KEYS = Object.keys(PROCESSES_FILTER_PARAMS) as Array<keyof typeof PROCESSES_FILTER_PARAMS>;

// Processes side panel related params with "processtable_" prefix
export const PROCESSES_SIDE_PANEL_INSTANCE_PARAM = 'processtable_sidePanelInstance';
export const PROCESSES_SELECTED_TASK_IDS_PARAM = 'processtable_selectedTaskIds';
export const PROCESS_EDITOR_NODE_ID_PARAM = 'processeditor_nodeId';

export type ProjectProcessingSearchOptions = {
    pipelineModal?: PipelineModalSelection | null;
    processesFilters?: ProcessesTableFiltersState;
    processesSidePanelInstance?: string | null;
    selectedTaskIds?: string[];
    processEditorNodeId?: string | null;
};

function isValidPipelineModalView(value: string | null): value is ProcessingPipelineModalView {
    return value === 'list' || value === 'summary' || value === 'edit';
}

export function parseProcessingViewFromPathname(pathname: string): ProcessingView {
    if (matchPath('/projects/:projectId/processing/pipeline', pathname)) return 'pipeline';
    if (matchPath('/projects/:projectId/processing/processes', pathname)) return 'processes';
    if (matchPath('/projects/:projectId/processing/processes/:instanceId/editor', pathname)) return 'processes';
    return 'summary';
}

export function searchParamsToPipelineModalSelection(searchParams: URLSearchParams): PipelineModalSelection | null {
    const ruleId = searchParams.get(PIPELINE_RULE_ID_PARAM);
    const view = searchParams.get(PIPELINE_VIEW_PARAM);
    if (!ruleId || !isValidPipelineModalView(view)) return null;
    return { ruleId, view };
}

export function searchParamsToProcessesTableFiltersState(searchParams: URLSearchParams): ProcessesTableFiltersState {
    const filters: ProcessesTableFiltersState = {};
    for (const key of PROCESSES_FILTER_STATE_KEYS) {
        const value = searchParams.get(PROCESSES_FILTER_PARAMS[key]);
        if (value) filters[key as keyof ProcessesTableFiltersState] = value;
    }
    return filters;
}

export function searchParamsToProcessesSidePanelInstance(searchParams: URLSearchParams): string | null {
    return searchParams.get(PROCESSES_SIDE_PANEL_INSTANCE_PARAM);
}

export function searchParamsToProcessesSelectedTaskIds(searchParams: URLSearchParams): string[] {
    const raw = searchParams.get(PROCESSES_SELECTED_TASK_IDS_PARAM);
    if (!raw) return [];
    return uniqueNonEmptyIds(raw.split(','));
}

export function searchParamsToProcessEditorNodeId(searchParams: URLSearchParams): string | null {
    return searchParams.get(PROCESS_EDITOR_NODE_ID_PARAM);
}

function uniqueNonEmptyIds(ids: string[]): string[] {
    const seen = new Set<string>();
    const uniqueIds: string[] = [];
    for (const id of ids) {
        const trimmed = id.trim();
        if (!trimmed || seen.has(trimmed)) continue;
        seen.add(trimmed);
        uniqueIds.push(trimmed);
    }
    return uniqueIds;
}

function deletePipelineModalParams(params: URLSearchParams) {
    for (const key of PIPELINE_MODAL_PARAM_KEYS) {
        params.delete(key);
    }
}

function deleteProcessesFilterParams(params: URLSearchParams) {
    for (const key of PROCESSES_FILTER_STATE_KEYS) {
        params.delete(PROCESSES_FILTER_PARAMS[key]);
    }
}

function deleteProcessesSidePanelParams(params: URLSearchParams) {
    params.delete(PROCESSES_SIDE_PANEL_INSTANCE_PARAM);
    params.delete(PROCESSES_SELECTED_TASK_IDS_PARAM);
}

export function pipelineModalSelectionToSearchParams(
    prev: URLSearchParams,
    selection: PipelineModalSelection | null
): URLSearchParams {
    const next = new URLSearchParams(prev);
    deletePipelineModalParams(next);
    if (selection) {
        next.set(PIPELINE_RULE_ID_PARAM, selection.ruleId);
        next.set(PIPELINE_VIEW_PARAM, selection.view);
    }
    return next;
}

export function processesTableFiltersStateToSearchParams(
    prev: URLSearchParams,
    filters: ProcessesTableFiltersState
): URLSearchParams {
    const next = new URLSearchParams(prev);
    deleteProcessesFilterParams(next);
    for (const key of PROCESSES_FILTER_STATE_KEYS) {
        const value = filters[key as keyof ProcessesTableFiltersState];
        if (value) next.set(PROCESSES_FILTER_PARAMS[key], value);
    }
    return next;
}

export function processesSidePanelInstanceToSearchParams(
    prev: URLSearchParams,
    sidePanelInstance: string | null
): URLSearchParams {
    const next = new URLSearchParams(prev);
    const previousInstance = prev.get(PROCESSES_SIDE_PANEL_INSTANCE_PARAM);
    const previousSelectedTaskIds = prev.get(PROCESSES_SELECTED_TASK_IDS_PARAM);
    deleteProcessesSidePanelParams(next);
    if (sidePanelInstance) {
        next.set(PROCESSES_SIDE_PANEL_INSTANCE_PARAM, sidePanelInstance);
        if (previousInstance === sidePanelInstance && previousSelectedTaskIds) {
            next.set(PROCESSES_SELECTED_TASK_IDS_PARAM, previousSelectedTaskIds);
        }
    }
    return next;
}

export function processesSelectedTaskIdsToSearchParams(
    prev: URLSearchParams,
    selectedTaskIds: string[]
): URLSearchParams {
    const next = new URLSearchParams(prev);
    const uniqueIds = uniqueNonEmptyIds(selectedTaskIds);
    if (uniqueIds.length === 0) {
        next.delete(PROCESSES_SELECTED_TASK_IDS_PARAM);
    } else {
        next.set(PROCESSES_SELECTED_TASK_IDS_PARAM, uniqueIds.join(','));
    }
    return next;
}

export function processEditorNodeIdToSearchParams(prev: URLSearchParams, nodeId: string | null): URLSearchParams {
    const next = new URLSearchParams(prev);
    if (!nodeId) {
        next.delete(PROCESS_EDITOR_NODE_ID_PARAM);
    } else {
        next.set(PROCESS_EDITOR_NODE_ID_PARAM, nodeId);
    }
    return next;
}

function buildProjectProcessingSearchParams(options: ProjectProcessingSearchOptions = {}): string {
    const params = new URLSearchParams();

    if (options.pipelineModal) {
        params.set(PIPELINE_RULE_ID_PARAM, options.pipelineModal.ruleId);
        params.set(PIPELINE_VIEW_PARAM, options.pipelineModal.view);
    }

    if (options.processesFilters) {
        for (const key of PROCESSES_FILTER_STATE_KEYS) {
            const value = options.processesFilters[key as keyof ProcessesTableFiltersState];
            if (value) params.set(PROCESSES_FILTER_PARAMS[key], value);
        }
    }

    if (options.processesSidePanelInstance) {
        params.set(PROCESSES_SIDE_PANEL_INSTANCE_PARAM, options.processesSidePanelInstance);
        if (options.selectedTaskIds && options.selectedTaskIds.length > 0) {
            params.set(PROCESSES_SELECTED_TASK_IDS_PARAM, uniqueNonEmptyIds(options.selectedTaskIds).join(','));
        }
    }

    if (options.processEditorNodeId) {
        params.set(PROCESS_EDITOR_NODE_ID_PARAM, options.processEditorNodeId);
    }

    const search = params.toString();
    return search ? `?${search}` : '';
}

function buildProjectProcessingPath(
    projectId: string,
    view: ProcessingView,
    options: ProjectProcessingSearchOptions = {}
): string {
    const pathname =
        view === 'summary' ? `/projects/${projectId}/processing` : `/projects/${projectId}/processing/${view}`;
    return `${pathname}${buildProjectProcessingSearchParams(options)}`;
}

/** Path to Processes with filter query params applied. */
export function buildProcessesPath(
    projectId: string,
    filters: Record<string, string> = {},
    processesSidePanelInstance: string | null = null,
    selectedTaskIds: string[] = []
): string {
    const processesFilters: ProcessesTableFiltersState = {};
    for (const key of PROCESSES_FILTER_STATE_KEYS) {
        const value = filters[key];
        if (value) processesFilters[key as keyof ProcessesTableFiltersState] = value;
    }

    return buildProjectProcessingPath(projectId, 'processes', {
        processesFilters,
        processesSidePanelInstance,
        selectedTaskIds,
    });
}

/** Path to Pipeline, optionally opening the app-node modal. */
export function buildPipelinePath(
    projectId: string,
    options?: { ruleId?: string; view?: ProcessingPipelineModalView }
): string {
    return buildProjectProcessingPath(projectId, 'pipeline', {
        pipelineModal: options?.ruleId ? { ruleId: options.ruleId, view: options.view ?? 'summary' } : undefined,
    });
}

export function buildSummaryPath(projectId: string): string {
    return buildProjectProcessingPath(projectId, 'summary');
}

export function buildProcessEditorPath(projectId: string, instanceId: string, options?: { nodeId?: string }): string {
    const pathname = `/projects/${projectId}/processing/processes/${instanceId}/editor`;
    const search = options?.nodeId ? `?${PROCESS_EDITOR_NODE_ID_PARAM}=${encodeURIComponent(options.nodeId)}` : '';
    return `${pathname}${search}`;
}
