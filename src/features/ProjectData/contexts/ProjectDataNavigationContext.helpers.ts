import { DATA_FILTER_PARAMS, DATA_FILTER_STATE_KEYS, DataTableFiltersState } from '@/domains/dataset/Dataset.helpers';
import { matchPath } from 'react-router-dom';

export function searchParamsToDataTableFiltersState(searchParams: URLSearchParams): DataTableFiltersState {
    const filters: DataTableFiltersState = {};
    for (const key of DATA_FILTER_STATE_KEYS) {
        const value = searchParams.get(DATA_FILTER_PARAMS[key]);
        if (value) filters[key] = value;
    }
    return filters;
}

export function parseSelectedDatasetIdFromPathname(pathname: string): string | null {
    return matchPath('/projects/:projectId/data/:datasetId', pathname)?.params.datasetId ?? null;
}
