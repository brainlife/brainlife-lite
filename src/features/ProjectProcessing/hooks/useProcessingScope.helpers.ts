import { formatSubjectSession } from '@/utils/Dataset.helpers';
import { ColumnFiltersState } from '@tanstack/react-table';

export const PROCESSING_SCOPE_KEYS = ['subject', 'session', 'app', 'ruleId', 'status', 'resource'] as const;

export type ProcessingScopeKey = (typeof PROCESSING_SCOPE_KEYS)[number];

export type ProcessingScope = Partial<Record<ProcessingScopeKey, string>>;

export const PROCESSING_SCOPE_LABELS: Record<ProcessingScopeKey, string> = {
    subject: 'Subject',
    session: 'Session',
    app: 'App',
    ruleId: 'Rule',
    status: 'Status',
    resource: 'Resource',
};

export function parseProcessingScope(searchParams: URLSearchParams): ProcessingScope {
    const scope: ProcessingScope = {};
    for (const key of PROCESSING_SCOPE_KEYS) {
        const value = searchParams.get(key);
        if (value) scope[key] = value;
    }
    return scope;
}

export function hasProcessingScope(scope: ProcessingScope): boolean {
    return PROCESSING_SCOPE_KEYS.some((key) => !!scope[key]);
}

export function toSearchParams(scope: ProcessingScope, base?: URLSearchParams): URLSearchParams {
    const params = new URLSearchParams(base);
    for (const key of PROCESSING_SCOPE_KEYS) {
        params.delete(key);
    }
    for (const key of PROCESSING_SCOPE_KEYS) {
        const value = scope[key];
        if (value) params.set(key, value);
    }
    return params;
}

/** Map shared scope to Processes table column filters (existing column ids). */
export function buildProcessesColumnFilters(scope: ProcessingScope): ColumnFiltersState {
    const filters: ColumnFiltersState = [];
    if (scope.app) filters.push({ id: 'App', value: scope.app });
    if (scope.status) filters.push({ id: 'Status', value: scope.status });
    const subjectSession = formatSubjectSession(scope.subject, scope.session);
    if (subjectSession) filters.push({ id: 'Subject / Session', value: subjectSession });
    if (scope.resource) filters.push({ id: 'Resource', value: scope.resource });
    return filters;
}
