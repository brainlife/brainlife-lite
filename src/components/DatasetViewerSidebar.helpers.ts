import { IDatatypeVisualizerOption } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { normalizeDatatypeTagList } from '@/utils/Datatype.helpers';
import { getId } from '@/utils/common';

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
    const subjectA = getDatasetSubject(datasetA);
    const subjectB = getDatasetSubject(datasetB);
    if (!subjectA || !subjectB || subjectA !== subjectB) return false;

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

    const uis = dataset.datatype?.uis;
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
    const datatypeName = typeof dataset.datatype?.name === 'string' ? dataset.datatype.name : 'Dataset';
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
