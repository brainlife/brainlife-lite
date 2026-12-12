import { ICollection } from '@/domains/collection/Collection.model';
import { ICollectionDataset } from '@/domains/dataset/Dataset.model';

export const SUBJECT_SESSION_COLUMN_ID = 'Subject / Session';

export function subjectSessionLabel(dataset: ICollectionDataset): string {
    const subject = dataset.dataset?.meta?.subject;
    const session = dataset.dataset?.meta?.session;
    const subjectText = subject == null || subject === '' ? '' : String(subject);
    const sessionText = session == null || session === '' ? '' : String(session);
    if (!subjectText && !sessionText) return '';
    if (!sessionText) return subjectText;
    if (!subjectText) return sessionText;
    return `${subjectText} / ${sessionText}`;
}

export function filterCollectionDatasets(
    datasets: ICollectionDataset[],
    searchTerm: string,
    datatypeId: string
): ICollectionDataset[] {
    const query = searchTerm.trim().toLowerCase();
    return datasets.filter((item) => {
        if (datatypeId && item.dataset?.datatype !== datatypeId) return false;
        if (!query) return true;
        const haystack = [
            subjectSessionLabel(item),
            item.dataset?.desc,
            ...(item.dataset?.tags ?? []),
            ...(item.dataset?.datatype_tags ?? []),
        ]
            .filter((value) => value != null && value !== '')
            .join(' ')
            .toLowerCase();
        return haystack.includes(query);
    });
}

export function groupDatasetsBySubjectSession(datasets: ICollectionDataset[]): ICollectionDataset[][] {
    const groups = new Map<string, ICollectionDataset[]>();
    for (const dataset of datasets) {
        const key = subjectSessionLabel(dataset);
        const group = groups.get(key);
        if (group) group.push(dataset);
        else groups.set(key, [dataset]);
    }
    return Array.from(groups.values());
}

export function collectionVersionOptions(
    current: Pick<ICollection, '_id' | 'version'> | null | undefined,
    versions: Pick<ICollection, '_id' | 'version'>[] | undefined
): { _id: string; version: string }[] {
    if (!current?._id || !versions) return [];
    const latest = versions[versions.length - 1];
    if (!latest?.version) {
        return [{ _id: current._id, version: current.version || 'Default' }];
    }
    return versions.map((item) => ({
        _id: item._id,
        version: item.version || 'Default',
    }));
}
