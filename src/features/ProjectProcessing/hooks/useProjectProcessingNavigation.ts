import { ProcessesTableFiltersState } from '@/features/ProjectProcessingProcesses/processesTable.types';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export type PipelineModalPage = 'list' | 'summary' | 'edit';

export type PipelineModalSelection = {
    ruleId: string;
    page: PipelineModalPage;
} | null;

export const PROCESSES_FILTER_PARAM_KEYS = ['status', 'subject', 'session', 'app', 'resource'] as const;
const LEGACY_PROCESSES_FILTER_PARAM_KEYS = ['subjectSession', 'ruleId'] as const;

function isPipelineModalPage(value: string | null): value is PipelineModalPage {
    return value === 'list' || value === 'summary' || value === 'edit';
}

/** Deep link into the pipeline app-node modal: `?ruleId=&page=summary` */
export function buildPipelineModalSearch(ruleId: string, page: PipelineModalPage = 'summary'): string {
    return `?${new URLSearchParams({ ruleId, page }).toString()}`;
}

export function parseProcessesFiltersFromSearchParams(searchParams: URLSearchParams): ProcessesTableFiltersState {
    const filters: ProcessesTableFiltersState = {};
    for (const key of PROCESSES_FILTER_PARAM_KEYS) {
        const value = searchParams.get(key);
        if (value) filters[key] = value;
    }
    return filters;
}

export function applyProcessesFiltersToSearchParams(
    prev: URLSearchParams,
    filters: ProcessesTableFiltersState
): URLSearchParams {
    const next = new URLSearchParams(prev);
    for (const key of PROCESSES_FILTER_PARAM_KEYS) {
        next.delete(key);
    }
    for (const key of LEGACY_PROCESSES_FILTER_PARAM_KEYS) {
        next.delete(key);
    }
    for (const key of PROCESSES_FILTER_PARAM_KEYS) {
        const value = filters[key];
        if (value) next.set(key, value);
    }
    return next;
}

/** Path to Processes with filter query params applied. */
export function buildProcessesPath(
    projectId: string,
    filters: ProcessesTableFiltersState = {},
    extraParams?: Record<string, string>
): string {
    const params = new URLSearchParams();

    // Apply filter params
    for (const key of PROCESSES_FILTER_PARAM_KEYS) {
        const value = filters[key as keyof ProcessesTableFiltersState];
        if (value) {
            params.set(key, value);
        }
    }

    // Apply extra params
    if (extraParams) {
        for (const [key, value] of Object.entries(extraParams)) {
            if (value) params.set(key, value);
        }
    }

    const search = params.toString();
    return `/projects/${projectId}/processing/processes${search ? `?${search}` : ''}`;
}

/**
 * Shared URL state for Project Processing children
 * (pipeline modal: `?ruleId=` + `page=…`; processes filters: status/subject/session/app/resource).
 */
function useProjectProcessingNavigation() {
    const [searchParams, setSearchParams] = useSearchParams();

    const selection = useMemo((): PipelineModalSelection => {
        const ruleId = searchParams.get('ruleId');
        const page = searchParams.get('page');
        if (!ruleId || !isPipelineModalPage(page)) return null;
        return { ruleId, page };
    }, [searchParams]);

    const open = (ruleId: string, page: PipelineModalPage = 'summary') => {
        setSearchParams((prev) => {
            if (prev.get('ruleId') === ruleId && prev.get('page') === page) return prev;
            const next = new URLSearchParams(prev);
            next.set('ruleId', ruleId);
            next.set('page', page);
            next.delete('appId');
            next.delete('groupId');
            next.delete('edit');
            return next;
        });
    };

    const setPage = (page: PipelineModalPage) => {
        setSearchParams((prev) => {
            const ruleId = prev.get('ruleId');
            if (!ruleId || prev.get('page') === page) return prev;
            const next = new URLSearchParams(prev);
            next.set('page', page);
            return next;
        });
    };

    const close = () => {
        setSearchParams((prev) => {
            if (!['ruleId', 'page', 'appId', 'groupId', 'edit'].some((key) => prev.has(key))) return prev;
            const next = new URLSearchParams(prev);
            next.delete('ruleId');
            next.delete('page');
            next.delete('appId');
            next.delete('groupId');
            next.delete('edit');
            return next;
        });
    };

    return { selection, open, setPage, close };
}

export default useProjectProcessingNavigation;
