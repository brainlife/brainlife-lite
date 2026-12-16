import * as treeSx from './PublicationPathTree.consts';

export function canonicalCohortName(cohort: string): string {
    const normalized = cohort.replace(/[-_\s]/g, '').toLowerCase();
    if (normalized === 'hcp') return 'HCP';
    if (normalized === 'camcan') return 'CamCAN';
    if (normalized === 'ping') return 'PING';
    return cohort;
}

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
