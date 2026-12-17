import { IDatatypeVisualizerOption } from '@/domains/datatype/Datatype.model';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { normalizeDatatypeTagList } from '@/domains/datatype/datatypeCompatibility';
import { getId } from '@/lib/mongoId';

export function getDatasetId(dataset: IDataset): string {
    if (typeof dataset._id === 'string' && dataset._id.length > 0) return dataset._id;

    const subject = getDatasetSubject(dataset) || 'unknown-subject';
    const session = getDatasetSession(dataset) || 'unknown-session';
    const datatypeKey = getDatasetDatatypeKey(dataset) || 'unknown-datatype';
    return `${subject}::${session}::${datatypeKey}`;
}

export function getDatasetSubject(dataset: IDataset): string {
    const subject = dataset.meta?.subject;
    if (typeof subject !== 'string') return '';
    return subject.trim().toLowerCase();
}

function getDatasetSession(dataset: IDataset): string {
    const session = dataset.meta?.session;
    if (typeof session !== 'string') return '';
    return session.trim().toLowerCase();
}

function normalizeTag(value: string): string {
    return value.trim().toLowerCase();
}

function getNormalizedDatatypeTags(dataset: IDataset): string[] {
    const normalized = normalizeDatatypeTagList(dataset.datatype_tags).map(normalizeTag);
    return [...new Set(normalized)].sort((a, b) => a.localeCompare(b));
}

export function getDatasetDatatypeKey(dataset: IDataset): string {
    const datatypeId = getId(dataset.datatype);
    const normalizedDatatypeId = typeof datatypeId === 'string' ? datatypeId.trim().toLowerCase() : '';
    const tags = getNormalizedDatatypeTags(dataset);
    return `${normalizedDatatypeId}::${tags.join('|')}`;
}

export function areDatasetsViewerCompatible(datasetA: IDataset, datasetB: IDataset): boolean {
    const datatypeA = getId(datasetA.datatype);
    const datatypeB = getId(datasetB.datatype);
    const normalizedDatatypeA = typeof datatypeA === 'string' ? datatypeA.trim().toLowerCase() : '';
    const normalizedDatatypeB = typeof datatypeB === 'string' ? datatypeB.trim().toLowerCase() : '';
    if (!normalizedDatatypeA || !normalizedDatatypeB || normalizedDatatypeA !== normalizedDatatypeB) return false;

    return true;
}

export function getDatasetThumbnail(
    dataset: IDataset,
    activeViewerOption: IDatatypeVisualizerOption | null
): string | null {
    if (activeViewerOption?.avatar) return activeViewerOption.avatar;

    const uis = typeof dataset.datatype === 'object' ? dataset.datatype?.uis : undefined;
    if (!Array.isArray(uis)) return null;

    if (activeViewerOption?.ui) {
        const match = uis.find(
            (ui): ui is IDatatypeVisualizerOption =>
                typeof ui !== 'string' && ui.ui === activeViewerOption.ui && typeof ui.avatar === 'string'
        );
        if (match?.avatar) return match.avatar;
    }

    const firstWithAvatar = uis.find(
        (ui): ui is IDatatypeVisualizerOption => typeof ui !== 'string' && typeof ui.avatar === 'string'
    );

    return firstWithAvatar?.avatar || null;
}

export function getDatasetLabel(dataset: IDataset): string {
    const datatypeName =
        typeof dataset.datatype === 'object' && typeof dataset.datatype?.name === 'string'
            ? dataset.datatype.name
            : 'Dataset';
    const subject = dataset.meta?.subject;
    const session = dataset.meta?.session;
    const run = dataset.meta?.run;

    const scope = [subject, session, run]
        .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
        .join(' / ');

    return scope ? `${datatypeName} (${scope})` : datatypeName;
}

export function getDatasetHeaderLabel(dataset: IDataset): string {
    const baseLabel = getDatasetLabel(dataset);
    const datatypeTags = normalizeDatatypeTagList(dataset.datatype_tags);
    if (datatypeTags.length === 0) return baseLabel;

    return `${baseLabel} [${datatypeTags.join(', ')}]`;
}

export function getDatasetDetailRows(dataset: IDataset): { label: string; value: string }[] {
    const datatypeTags = normalizeDatatypeTagList(dataset.datatype_tags);
    const rows: { label: string; value: string }[] = [
        {
            label: 'Subject',
            value: typeof dataset.meta?.subject === 'string' ? dataset.meta.subject : 'Unknown',
        },
        {
            label: 'Session',
            value: typeof dataset.meta?.session === 'string' ? dataset.meta.session : 'N/A',
        },
        {
            label: 'Datatype tags',
            value: datatypeTags.length > 0 ? datatypeTags.join(', ') : 'None',
        },
        {
            label: 'Dataset ID',
            value: dataset._id || 'Unavailable',
        },
    ];

    const run = dataset.meta?.run;
    if (typeof run === 'string' && run.trim().length > 0) {
        rows.splice(2, 0, {
            label: 'Run',
            value: run,
        });
    }

    return rows;
}

export interface DatasetSidebarItem {
    id: string;
    dataset: IDataset;
    label: string;
    details: { label: string; value: string }[];
    comparisonCode?: { index: number; color: string };
    isSelected: boolean;
    isSelectionDisabled: boolean;
    disableReason: string;
    tagsLabel: string;
}

export function buildDatasetSidebarItems(
    datasets: IDataset[],
    selectedDatasetIds: string[],
    maxSelected: number,
    comparisonCodesByDatasetId?: Record<string, { index: number; color: string }>
): DatasetSidebarItem[] {
    return datasets.map((dataset) => {
        const id = getDatasetId(dataset);
        const isSelected = selectedDatasetIds.includes(id);
        const isSelectionDisabled = !isSelected && selectedDatasetIds.length >= maxSelected;
        const tagsLabel = normalizeDatatypeTagList(dataset.datatype_tags).length
            ? normalizeDatatypeTagList(dataset.datatype_tags).join(', ')
            : 'No datatype tags';
        return {
            id,
            dataset,
            label: getDatasetLabel(dataset),
            details: getDatasetDetailRows(dataset),
            comparisonCode: comparisonCodesByDatasetId?.[id],
            isSelected,
            isSelectionDisabled,
            disableReason: isSelectionDisabled
                ? `Maximum ${maxSelected} datasets selected. Deselect one to add this dataset.`
                : '',
            tagsLabel,
        };
    });
}

export function filterAvailableDatasetItems(items: DatasetSidebarItem[], searchText: string): DatasetSidebarItem[] {
    const search = searchText.trim().toLowerCase();
    return items.filter((item) => !item.isSelected && (!search || item.label.toLowerCase().includes(search)));
}

export function findNextEnabledIndex(
    items: DatasetSidebarItem[],
    startIndex: number,
    direction: 1 | -1
): number | null {
    let index = startIndex + direction;
    while (index >= 0 && index < items.length) {
        if (!items[index].isSelectionDisabled) return index;
        index += direction;
    }
    return null;
}

export function findFirstEnabledIndex(items: DatasetSidebarItem[]): number {
    return items.findIndex((item) => !item.isSelectionDisabled);
}

export function findLastEnabledIndex(items: DatasetSidebarItem[]): number {
    for (let index = items.length - 1; index >= 0; index -= 1) {
        if (!items[index].isSelectionDisabled) return index;
    }
    return -1;
}

export function clampActiveOptionIndex(items: DatasetSidebarItem[], current: number): number {
    const clamped = Math.min(current, items.length - 1);
    if (!items[clamped]?.isSelectionDisabled) return clamped;
    const firstEnabled = findFirstEnabledIndex(items);
    return firstEnabled >= 0 ? firstEnabled : clamped;
}
