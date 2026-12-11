import type { IDataset } from '@/models/Dataset.model';
import { getId } from '@/lib/common';

/** Display compatibility for reference copies created before Warehouse preserved external storage. */
export function referenceDatasetView(dataset: IDataset | undefined): IDataset | undefined {
    if (!dataset || dataset.storage !== 'copy') return dataset;
    let storage: unknown = dataset.storage;
    let config: unknown = dataset.storage_config;
    for (let depth = 0; depth < 32 && storage === 'copy'; depth++) {
        if (!config || typeof config !== 'object') return dataset;
        const wrapper = config as Record<string, unknown>;
        storage = wrapper.storage;
        config = wrapper.storage_config;
    }
    if (storage !== 'external' || !config || typeof config !== 'object') return dataset;
    return { ...dataset, storage: 'external', storage_config: config as IDataset['storage_config'] };
}

export function referenceSourceProjectId(dataset: IDataset): string | undefined {
    const locator = dataset.storage_config?.locator as { project?: string } | undefined;
    return locator?.project || getId(dataset.project);
}
