import { isAxiosError } from 'axios';
import { IDataset } from './Dataset.model';
import { IDatasetLite } from '@/domains/dataset/datasetQueries';
import { IApp } from '@/domains/app/App.model';
import { getId } from '@/lib/mongoId';
import { isValidatorService } from '@/domains/task/Task.helpers';

export const getDatasetValidatorTaskId = (dataset: IDataset) => {
    if (isValidatorService(dataset.prov?.task?.service || '')) {
        return dataset.prov?.task_id;
    } else {
        return ''; // no validator
    }
};

// retrieves the original task that generated this dataset
export const getDatasetAppTaskId = (dataset: IDataset | undefined) => {
    if (!dataset) return '';

    if (isValidatorService(dataset?.prov?.task?.service || '')) {
        return dataset?.prov?.task?.follow_task_id;
    } else {
        // we assume the dataset is being archived directly from the app task
        return dataset?.prov?.task_id;
    }
};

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

export const DATA_FILTER_STATE_KEYS = Object.keys(DATA_FILTER_PARAMS) as Array<keyof typeof DATA_FILTER_PARAMS>;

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

/** Path to project Data, with optional dataset modal and filter query params. */
export function buildDataPath(
    projectId: string,
    filters: DataTableFiltersState = {},
    datasetId?: string | null
): string {
    const pathname = datasetId ? `/projects/${projectId}/data/${datasetId}` : `/projects/${projectId}/data`;
    return `${pathname}${buildDataSearch(filters)}`;
}

/** Human-readable origin of a dataset: producing app, upload, copy source, or description. */
export function getDatasetSourceLabel(dataset: IDatasetLite, appsMap: Map<string | undefined, IApp>): string {
    if (dataset.prov?.task?.config?._app) {
        const appId = getId(dataset.prov.task.config._app);
        if (!appId) return dataset.prov?.task?.name ?? '';
        return appsMap.get(appId)?.name ?? dataset.prov?.task?.name ?? '';
    }
    if (dataset.prov?.task?.name?.includes(`upload.`)) {
        return `Uploaded Data`;
    }
    if (dataset.storage === 'copy') {
        if (dataset.storage_config?.storage === 'datalad') {
            return `Datalad ${dataset.storage_config?.storage_config?.path}`;
        }
        return `${dataset.storage_config?.project?.name}`;
    }
    return dataset.desc ?? '';
}

export function formatSubjectSession(subject?: string, session?: string): string {
    return [subject, session].filter(Boolean).join(' / ');
}

export function getCopyErrorMessage(error: unknown): string {
    const response = isAxiosError<{ message?: string; errors?: string[] }>(error) ? error.response?.data : undefined;
    return response?.message || response?.errors?.join(', ') || 'There was an error adding data';
}
