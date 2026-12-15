import { describe, expect, it } from 'vitest';
import { COHORT_TONE_SX, DATATYPE_TONE_SX } from './PublicationPathTree.consts';
import { canonicalCohortName, cohortToneSx, datatypeToneSx } from './PublicationPathTree.helpers';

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
});
