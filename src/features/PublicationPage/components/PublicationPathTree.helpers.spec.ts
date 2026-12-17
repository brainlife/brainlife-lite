import { describe, expect, it } from 'vitest';
import {
    COHORT_TONE_SX,
    DATATYPE_TONE_SX,
    activeCohortChip,
    cohortBadge,
    cohortChip,
    datatype,
} from './PublicationPathTree.consts';
import {
    cohortBadgeSx,
    cohortChipSx,
    cohortToneSx,
    datatypeLabel,
    datatypePillSx,
    datatypeTitle,
    datatypeToneSx,
    filterSubjectsBySearch,
    formatCount,
    formatSize,
    subjectCohorts,
    subjectDatatypes,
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

describe('cohortBadgeSx', () => {
    it('lays the cohort tone over the base badge', () => {
        expect(cohortBadgeSx('PING')).toEqual({ ...cohortBadge, ...COHORT_TONE_SX.ping });
        expect(cohortBadgeSx('PING').color).toBe('var(--mui-palette-error-main)');
    });

    it('keeps the plain badge for a cohort without a tone', () => {
        expect(cohortBadgeSx('ADNI')).toEqual(cohortBadge);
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

describe('datatypeLabel and datatypeTitle', () => {
    it('labels a datatype by its last path segment in capitals', () => {
        expect(datatypeLabel('neuro/anat/t1w')).toBe('T1W');
        expect(datatypeLabel('/')).toBe('/');
    });

    it('titles a datatype with its tags when it has any', () => {
        expect(datatypeTitle('neuro/dwi')).toBe('Datatype: neuro/dwi');
        expect(datatypeTitle('neuro/dwi', [])).toBe('Datatype: neuro/dwi');
        expect(datatypeTitle('neuro/dwi', ['a', 'b'])).toBe('Datatype: neuro/dwi (a, b)');
    });
});

describe('formatSize and formatCount', () => {
    it.each([
        [undefined, ''],
        [-1, ''],
        [Number.NaN, ''],
        [0, '0 B'],
        [512, '512.0 B'],
        [1000, '1000.0 B'],
        [1023, '1023.0 B'],
        [10 * 1024, '10.0 KB'],
        [9.5 * 1024, '9.50 KB'],
        [1024, '1.00 KB'],
        [15 * 1024 * 1024, '15.0 MB'],
        [1024 ** 5 * 2, '2048.0 TB'],
    ])('formats %s as %s', (size, text) => {
        expect(formatSize(size)).toBe(text);
    });

    it('pluralizes a count', () => {
        expect(formatCount(1, 'file')).toBe('1 file');
        expect(formatCount(0, 'file')).toBe('0 files');
        expect(formatCount(2, 'dataset')).toBe('2 datasets');
    });
});

describe('subject helpers', () => {
    const dataset = (datasetId: string) => ({ datasetId, name: datasetId, key: `${datasetId}/`, isFolder: true });
    const datasets = [dataset('a'), dataset('b'), dataset('c')];

    it('lists each datatype of a subject once', () => {
        const metadata = { a: { datatype: 'neuro/dwi' }, b: { datatype: 'neuro/dwi' }, c: {} };
        expect(subjectDatatypes(datasets, metadata as never)).toEqual(['neuro/dwi']);
    });

    it('lists the cohorts of a subject once, in cohort order', () => {
        expect(subjectCohorts(datasets, { a: 'PING', b: 'HCP', c: 'PING' })).toEqual(['HCP', 'PING']);
    });

    it('leaves out datasets that have no cohort when listing the cohorts of a subject', () => {
        expect(subjectCohorts(datasets, { a: 'PING' })).toEqual(['PING']);
    });

    describe('filterSubjectsBySearch', () => {
        const grouped: Array<[string, ReturnType<typeof dataset>[]]> = [
            ['01', [dataset('a')]],
            ['02', [dataset('b')]],
        ];
        const metadata = {
            a: { datatype: 'neuro/dwi', datatype_tags: ['Preprocessed'] },
            b: { datatype: 'neuro/anat' },
        } as never;

        it('ignores case in the subject name', () => {
            const named: Array<[string, ReturnType<typeof dataset>[]]> = [['Sub-A', [dataset('a')]]];
            expect(filterSubjectsBySearch(named, metadata, 'sub-a')).toEqual(named);
        });

        it('keeps a subject when only one of its datasets matches', () => {
            const shared: Array<[string, ReturnType<typeof dataset>[]]> = [['01', [dataset('a'), dataset('b')]]];
            expect(filterSubjectsBySearch(shared, metadata, 'dwi')).toEqual(shared);
            expect(filterSubjectsBySearch(shared, metadata, 'anat')).toEqual(shared);
        });

        it('keeps everything for a blank search', () => {
            expect(filterSubjectsBySearch(grouped, metadata, '  ')).toEqual(grouped);
        });

        it.each([
            ['01', ['01']],
            ['DWI', ['01']],
            ['preproc', ['01']],
            ['b', ['02']],
            ['missing', []],
        ])('matches subject, datatype, tag or dataset id for %s', (search, expected) => {
            expect(filterSubjectsBySearch(grouped, metadata, search).map(([subject]) => subject)).toEqual(expected);
        });
    });
});
