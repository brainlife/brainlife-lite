import { IDatasetLite } from '@/hooks/datasetQueries';
import { IApp } from '@/models/App.model';
import { getId } from '@/utils/common';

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
