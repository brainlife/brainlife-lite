import type { DatasetMetadata } from '@/domains/dataset/datasetMetadata';
import {
    canonicalCohortName,
    sortCohorts,
    type SubjectDataset,
} from '@/domains/publication/publicationStorage.helpers';
import * as treeSx from './PublicationPathTree.consts';

export function cohortToneSx(cohort: string) {
    const tone = canonicalCohortName(cohort)
        .replace(/[^a-z0-9]/gi, '')
        .toLowerCase();
    return Object.prototype.hasOwnProperty.call(treeSx.COHORT_TONE_SX, tone)
        ? treeSx.COHORT_TONE_SX[tone as keyof typeof treeSx.COHORT_TONE_SX]
        : undefined;
}

export function datatypeToneSx(datatype: string) {
    const normalized = datatype.toLowerCase();
    if (/anat|t1w|t2w|flair/.test(normalized)) return treeSx.DATATYPE_TONE_SX.anatomy;
    if (/dwi|diff|tensor|fa|md|csd|peaks?|fod|odf/.test(normalized)) return treeSx.DATATYPE_TONE_SX.diffusion;
    if (/func|bold|fmri/.test(normalized)) return treeSx.DATATYPE_TONE_SX.functional;
    if (/tck|track|tract/.test(normalized)) return treeSx.DATATYPE_TONE_SX.tractography;
    if (/surf|mesh|shape/.test(normalized)) return treeSx.DATATYPE_TONE_SX.surface;
    return treeSx.DATATYPE_TONE_SX.other;
}

export function cohortChipSx(cohort: string, isActive: boolean) {
    return isActive ? { ...treeSx.activeCohortChip, ...cohortToneSx(cohort) } : treeSx.cohortChip;
}

export function cohortBadgeSx(cohort: string) {
    return { ...treeSx.cohortBadge, ...cohortToneSx(cohort) };
}

export function datatypePillSx(datatype: string) {
    return { ...treeSx.datatype, ...datatypeToneSx(datatype) };
}

export function datatypeLabel(datatype: string): string {
    return datatype.split('/').filter(Boolean).pop()?.toUpperCase() || datatype.toUpperCase();
}

export function datatypeTitle(datatype: string, tags?: string[]): string {
    return `Datatype: ${datatype}${tags?.length ? ` (${tags.join(', ')})` : ''}`;
}

export function formatSize(size?: number): string {
    if (typeof size !== 'number' || !Number.isFinite(size) || size < 0) return '';
    if (size === 0) return '0 B';

    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const exponent = Math.min(Math.floor(Math.log(size) / Math.log(1024)), units.length - 1);
    const value = size / 1024 ** exponent;
    return `${value.toFixed(value >= 10 ? 1 : 2)} ${units[exponent]}`;
}

export function formatCount(count: number, singular: string): string {
    return `${count} ${singular}${count === 1 ? '' : 's'}`;
}

export function subjectDatatypes(datasets: SubjectDataset[], datasetMetadata: Record<string, DatasetMetadata>) {
    return Array.from(
        new Set(datasets.map((dataset) => datasetMetadata[dataset.datasetId]?.datatype).filter(Boolean))
    ) as string[];
}

export function subjectCohorts(datasets: SubjectDataset[], cohortMap: Record<string, string>) {
    return sortCohorts(
        Array.from(
            new Set(
                datasets.map((dataset) => cohortMap[dataset.datasetId]).filter((cohort): cohort is string => !!cohort)
            )
        )
    );
}

export function filterSubjectsBySearch(
    datasetsBySubject: Array<[string, SubjectDataset[]]>,
    datasetMetadata: Record<string, DatasetMetadata>,
    search: string
) {
    const normalizedSearch = search.trim().toLowerCase();
    return datasetsBySubject.filter(([subject, datasets]) => {
        if (!normalizedSearch) return true;
        return (
            subject.toLowerCase().includes(normalizedSearch) ||
            datasets.some((dataset) => {
                const metadata = datasetMetadata[dataset.datasetId];
                return (
                    dataset.datasetId.toLowerCase().includes(normalizedSearch) ||
                    metadata?.datatype?.toLowerCase().includes(normalizedSearch) ||
                    metadata?.datatype_tags?.some((tag) => tag.toLowerCase().includes(normalizedSearch))
                );
            })
        );
    });
}
