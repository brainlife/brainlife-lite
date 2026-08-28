import { matchPath } from 'react-router-dom';

export type DataTableFiltersState = {
    subject?: string;
    session?: string;
    datatype?: string;
    source?: string;
    annotations?: string;
};

export const EMPTY_DATA_TABLE_FILTERS: DataTableFiltersState = {};

export const DATA_FILTER_PARAMS = {
    subject: 'datatable_subject',
    session: 'datatable_session',
    datatype: 'datatable_datatype',
    source: 'datatable_source',
    annotations: 'datatable_annotations',
} as const;

const DATA_FILTER_STATE_KEYS = Object.keys(DATA_FILTER_PARAMS) as Array<keyof typeof DATA_FILTER_PARAMS>;

export function searchParamsToDataTableFiltersState(searchParams: URLSearchParams): DataTableFiltersState {
    const filters: DataTableFiltersState = {};
    for (const key of DATA_FILTER_STATE_KEYS) {
        const value = searchParams.get(DATA_FILTER_PARAMS[key]);
        if (value) filters[key] = value;
    }
    return filters;
}

export function dataTableFiltersStateToSearchParams(
    prev: URLSearchParams,
    filters: DataTableFiltersState
): URLSearchParams {
    const next = new URLSearchParams(prev);
    for (const key of DATA_FILTER_STATE_KEYS) {
        next.delete(DATA_FILTER_PARAMS[key]);
        const value = filters[key];
        if (value) next.set(DATA_FILTER_PARAMS[key], value);
    }
    return next;
}

function buildDataSearch(filters: DataTableFiltersState = {}): string {
    const params = dataTableFiltersStateToSearchParams(new URLSearchParams(), filters);
    const search = params.toString();
    return search ? `?${search}` : '';
}

export function parseSelectedDatasetIdFromPathname(pathname: string): string | null {
    return matchPath('/projects/:projectId/data/:datasetId', pathname)?.params.datasetId ?? null;
}

/** Path to project Data, with optional dataset modal and filter query params. */
export function buildDataPath(
    projectId: string,
    filters: DataTableFiltersState = {},
    datasetId?: string | null
): string {
    const pathname = datasetId ? `/projects/${projectId}/data/${datasetId}` : `/projects/${projectId}/data`;
    return `${pathname}${buildDataSearch(filters)}`;
}
