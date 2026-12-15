import { describe, expect, it } from 'vitest';
import { COHORT_TONE_SX, DATATYPE_TONE_SX, activeCohortChip, cohortChip, datatype } from './PublicationPathTree.consts';
import {
    canonicalCohortName,
    cohortChipSx,
    cohortToneSx,
    datatypePillSx,
    datatypeToneSx,
} from './PublicationPathTree.helpers';

describe('datatypeToneSx', () => {
    it.each([
        ['neuro/t1w', 'anatomy'],
        ['neuro/csd', 'diffusion'],
        ['neuro/peaks', 'diffusion'],
        ['neuro/dwi', 'diffusion'],
        ['neuro/func/task', 'functional'],
        ['neuro/tractography', 'tractography'],
        ['neuro/mesh', 'surface'],
        ['neuro/unknown', 'other'],
    ] as const)('picks the %s look from %s', (datatype, tone) => {
        expect(datatypeToneSx(datatype)).toBe(DATATYPE_TONE_SX[tone]);
    });

    it.each([
        ['anat', 'anatomy'],
        ['t1w', 'anatomy'],
        ['t2w', 'anatomy'],
        ['flair', 'anatomy'],
        ['dwi', 'diffusion'],
        ['diff', 'diffusion'],
        ['tensor', 'diffusion'],
        ['fa', 'diffusion'],
        ['md', 'diffusion'],
        ['csd', 'diffusion'],
        ['peak', 'diffusion'],
        ['peaks', 'diffusion'],
        ['fod', 'diffusion'],
        ['odf', 'diffusion'],
        ['func', 'functional'],
        ['bold', 'functional'],
        ['fmri', 'functional'],
        ['tck', 'tractography'],
        ['track', 'tractography'],
        ['tract', 'tractography'],
        ['surf', 'surface'],
        ['mesh', 'surface'],
        ['shape', 'surface'],
        ['T1W', 'anatomy'],
        ['BOLD', 'functional'],
        ['Shape', 'surface'],
    ] as const)('maps the keyword %s to the %s look', (keyword, tone) => {
        expect(datatypeToneSx(`neuro/${keyword}`)).toBe(DATATYPE_TONE_SX[tone]);
    });

    it.each([
        ['neuro/anat-fa', 'anatomy'],
        ['neuro/dwi-bold', 'diffusion'],
        ['neuro/func-track', 'functional'],
        ['neuro/track-surf', 'tractography'],
    ] as const)('checks anatomy, diffusion, functional, tractography, then surface: %s is %s', (datatype, tone) => {
        expect(datatypeToneSx(datatype)).toBe(DATATYPE_TONE_SX[tone]);
    });

    it('colors diffusion datatypes with the primary palette color', () => {
        expect(datatypeToneSx('neuro/csd').color).toBe('var(--mui-palette-primary-main)');
        expect(datatypeToneSx('neuro/peaks').color).toBe('var(--mui-palette-primary-main)');
    });

    it('tints the border and background of a tone from the same palette color', () => {
        expect(DATATYPE_TONE_SX.surface).toEqual({
            borderColor: 'color-mix(in srgb, var(--mui-palette-warning-main) 45%, transparent)',
            background: 'color-mix(in srgb, var(--mui-palette-warning-main) 12%, transparent)',
            color: 'var(--mui-palette-warning-main)',
        });
    });
});

describe('cohortToneSx', () => {
    it.each([
        ['HCP', 'hcp'],
        ['hcp', 'hcp'],
        ['CamCAN', 'camcan'],
        ['cam-can', 'camcan'],
        ['PING', 'ping'],
        ['ping', 'ping'],
        ['Cam CAN', 'camcan'],
        ['hcp ', 'hcp'],
        ['P-ING', 'ping'],
    ] as const)('maps %s to the %s look', (cohort, tone) => {
        expect(cohortToneSx(cohort)).toBe(COHORT_TONE_SX[tone]);
    });

    it('leaves unknown cohorts unstyled', () => {
        expect(cohortToneSx('ADNI')).toBeUndefined();
    });
});

describe('canonicalCohortName', () => {
    it('spells known cohorts the standard way and passes others through', () => {
        expect(canonicalCohortName('cam_can')).toBe('CamCAN');
        expect(canonicalCohortName('ADNI')).toBe('ADNI');
    });

    it.each([
        ['HCP', 'HCP'],
        ['hcp', 'HCP'],
        ['PING', 'PING'],
        ['ping', 'PING'],
        ['P-ing', 'PING'],
        ['camcan', 'CamCAN'],
        ['Cam-CAN', 'CamCAN'],
        ['cam can', 'CamCAN'],
    ])('spells %s as %s', (cohort, spelled) => {
        expect(canonicalCohortName(cohort)).toBe(spelled);
    });
});

describe('cohortChipSx', () => {
    it('tones an active chip with its cohort color on top of the active look', () => {
        expect(cohortChipSx('PING', true)).toEqual({ ...activeCohortChip, ...COHORT_TONE_SX.ping });
        expect(cohortChipSx('PING', true).color).toBe('var(--mui-palette-error-main)');
    });

    it('leaves an inactive chip dim and untoned', () => {
        expect(cohortChipSx('PING', false)).toBe(cohortChip);
        expect(cohortChipSx('PING', false)).not.toHaveProperty('color', 'var(--mui-palette-error-main)');
    });

    it('keeps the plain active look for a cohort without a tone', () => {
        expect(cohortChipSx('ADNI', true)).toEqual(activeCohortChip);
    });
});

describe('datatypePillSx', () => {
    it('lays the datatype tone over the base pill', () => {
        expect(datatypePillSx('neuro/dwi')).toEqual({ ...datatype, ...DATATYPE_TONE_SX.diffusion });
        expect(datatypePillSx('neuro/dwi').color).toBe('var(--mui-palette-primary-main)');
    });

    it('uses the muted look for an unknown datatype', () => {
        expect(datatypePillSx('neuro/unknown').color).toBe('var(--mui-palette-text-secondary)');
    });
});
