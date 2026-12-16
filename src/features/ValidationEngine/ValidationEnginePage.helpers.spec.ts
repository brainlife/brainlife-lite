import type { Batch, EngineConfig, Submission } from '@/domains/validation/validationEngine';
import type { SubmissionEntry } from './hooks/useValidationSubmission';
import {
    areFilesReady,
    canContinue,
    completedBatchKey,
    duplicateNameKeys,
    entryAlias,
    hasDuplicateComparisons,
    isTeamStepComplete,
    modalFooterHint,
    pickPredictionImages,
    pickResumeFiles,
    ReviewState,
    submissionActionLabel,
    withSubmittedBatch,
} from './ValidationEnginePage.helpers';

const NAME = 'sub-01_stain-PV_seg-White_desc-pred_SPIM.nii.gz';
const entry = (filename: string, key = filename, datatype = 'mask'): SubmissionEntry => ({
    key,
    datatype,
    source: { provider: 'local', filename, size: 1 },
});
const file = (name: string) => new File(['x'], name);
const batch = (id: string, overrides: Partial<Batch> = {}): Batch => ({
    id,
    team: 'Team',
    description: '',
    status: 'queued',
    fileCount: 1,
    createdAt: '2026-01-01T00:00:00Z',
    comparisonKey: '',
    ...overrides,
});
const row = (overrides: Partial<Submission> = {}): Submission => ({
    id: 'row',
    team: 'Team',
    subject: '01',
    datatype: 'mask',
    filename: `sub-01/${NAME}`,
    status: 'awaiting_upload',
    createdAt: '',
    ...overrides,
});

describe('entryAlias', () => {
    it('reads the subject from the filename, or returns an empty string', () => {
        expect(entryAlias(entry(`sub-01/${NAME}`))).toBe('01');
        expect(entryAlias(entry('mask.nii.gz'))).toBe('');
    });
});

describe('duplicateNameKeys', () => {
    it('marks every entry whose base name repeats, ignoring folders', () => {
        const entries = [entry(`a/${NAME}`, 'a'), entry(`b/${NAME}`, 'b'), entry('other.nii.gz', 'c')];
        expect([...duplicateNameKeys(entries)]).toEqual(['a', 'b']);
    });

    it('is empty when every name is unique', () => {
        expect(duplicateNameKeys([entry(NAME), entry('other.nii.gz')]).size).toBe(0);
    });
});

describe('hasDuplicateComparisons', () => {
    it('finds one duplicate pair among other entries', () => {
        const other = 'sub-01_stain-PV_seg-White_method-B_desc-pred_SPIM.nii.gz';
        const unique = 'sub-02_stain-PV_seg-White_desc-pred_SPIM.nii.gz';
        expect(hasDuplicateComparisons([entry(NAME), entry(other), entry(unique)])).toBe(true);
    });

    it('is true when two entries share subject, stain, crop, modality and datatype', () => {
        const other = 'sub-01_stain-PV_seg-White_method-B_desc-pred_SPIM.nii.gz';
        expect(hasDuplicateComparisons([entry(NAME), entry(other)])).toBe(true);
    });

    it.each([
        ['subject', 'sub-02_stain-PV_seg-White_desc-pred_SPIM.nii.gz'],
        ['stain', 'sub-01_stain-NF_seg-White_desc-pred_SPIM.nii.gz'],
        ['crop', 'sub-01_stain-PV_seg-Gray_desc-pred_SPIM.nii.gz'],
        ['modality', 'sub-01_stain-PV_seg-White_desc-pred_LSM.nii.gz'],
    ])('is false when the %s differs', (_, other) => {
        expect(hasDuplicateComparisons([entry(NAME), entry(other)])).toBe(false);
    });

    it('is false when the datatype differs', () => {
        expect(hasDuplicateComparisons([entry(NAME, 'a', 'mask'), entry(NAME, 'b', 'other')])).toBe(false);
    });
});

describe('pickPredictionImages', () => {
    it('skips a file whose name only contains .nii.gz', () => {
        const pick = pickPredictionImages([file('a.nii.gz'), file('a.nii.gz.txt')]);
        expect(pick.images?.map((image) => image.name)).toEqual(['a.nii.gz']);
        expect(pick.message).toMatch(/^1 other file/);
    });

    it('keeps only .nii.gz files, sorted by name, and counts skipped files', () => {
        const pick = pickPredictionImages([file('b.nii.gz'), file('notes.txt'), file('.DS_Store'), file('a.nii.gz')]);
        expect(pick.images?.map((image) => image.name)).toEqual(['a.nii.gz', 'b.nii.gz']);
        expect(pick.message).toBe('1 other file(s) were skipped. Only .nii.gz predictions are used.');
    });

    it('has no message when nothing was skipped', () => {
        expect(pickPredictionImages([file('a.nii.gz')]).message).toBe('');
    });

    it('refuses a choice with no predictions', () => {
        const pick = pickPredictionImages([file('notes.txt')]);
        expect(pick.images).toBeUndefined();
        expect(pick.message).toMatch(/1–1,000 compressed NIfTI/);
    });

    it('accepts 1,000 predictions and refuses 1,001', () => {
        const images = Array.from({ length: 1001 }, (_, index) => file(`${index}.nii.gz`));
        expect(pickPredictionImages(images.slice(0, 1000)).images).toHaveLength(1000);
        expect(pickPredictionImages(images).images).toBeUndefined();
    });
});

describe('pickResumeFiles', () => {
    it('matches the image by base name and picks label.json', () => {
        const image = file(NAME);
        const label = file('label.json');
        expect(pickResumeFiles(row({ provider: 'local' }), [label, image])).toEqual({ file: image, label });
    });

    it('needs the image for a local upload', () => {
        expect(pickResumeFiles(row({ provider: 'local' }), [file('label.json')])).toBeUndefined();
    });

    it('needs label.json when the row requires a label', () => {
        expect(pickResumeFiles(row({ provider: 'dandi', labelRequired: true }), [file(NAME)])).toBeUndefined();
        expect(pickResumeFiles(row({ provider: 'dandi' }), [])).toEqual({ file: undefined, label: undefined });
    });
});

describe('areFilesReady', () => {
    const name = `sub-01/${NAME}`;
    const config: EngineConfig = { ready: true, version: 3, datatypes: [] };
    const review: ReviewState = {
        isFetching: false,
        isError: false,
        data: { complete: true, results: [{ valid: true }] },
    };
    const ready = {
        config,
        description: 'Method',
        accessAllowed: true,
        entries: [entry(name)],
        review,
        maskTypeId: 'mask',
    };

    it('is true when the service, team and every file are ready', () => {
        expect(areFilesReady(ready)).toBe(true);
    });

    it('checks every file and every review result, not just one', () => {
        const second = `sub-02/${NAME.replace('sub-01', 'sub-02')}`;
        const both: ReviewState = { ...review, data: { complete: true, results: [{ valid: true }, { valid: true }] } };
        expect(areFilesReady({ ...ready, entries: [entry(name), entry(second)], review: both })).toBe(true);
        const mixed: ReviewState = {
            ...review,
            data: { complete: true, results: [{ valid: true }, { valid: false }] },
        };
        expect(areFilesReady({ ...ready, entries: [entry(name), entry(second)], review: mixed })).toBe(false);
        expect(areFilesReady({ ...ready, entries: [entry(name), entry(second, second, 'other')], review: both })).toBe(
            false
        );
        expect(areFilesReady({ ...ready, entries: [entry(name), entry('sub-02/mask.nii.gz')], review: both })).toBe(
            false
        );
    });

    it.each([
        ['the service is not ready', { config: { ...config, ready: false } }],
        ['the service is an older version', { config: { ...config, version: 2 } }],
        ['there is no config', { config: undefined }],
        ['the description is blank', { description: '  ' }],
        ['team access is not allowed', { accessAllowed: false }],
        ['there are no files', { entries: [], review: { ...review, data: { complete: true, results: [] } } }],
        ['the review is loading', { review: { ...review, isFetching: true } }],
        ['the review failed', { review: { ...review, isError: true } }],
        ['the review is incomplete', { review: { ...review, data: { complete: false, results: [{ valid: true }] } } }],
        ['the review has no data', { review: { isFetching: false, isError: false } }],
        ['the review covers fewer files', { review: { ...review, data: { complete: true, results: [] } } }],
        ['a file is invalid', { review: { ...review, data: { complete: true, results: [{ valid: false }] } } }],
        ['a filename has an issue', { entries: [entry('mask.nii.gz')] }],
        ['there is no mask datatype', { maskTypeId: undefined }],
        ['a file is not a mask', { entries: [entry(name, name, 'other')] }],
        [
            'two files share a name',
            {
                entries: [entry(`sub-01/${NAME}`, 'a'), entry(`sub-01/${NAME}`, 'b')],
                review: { ...review, data: { complete: true, results: [{ valid: true }, { valid: true }] } },
            },
        ],
        [
            'two files share a comparison',
            {
                entries: [entry(name), entry('sub-01/sub-01_stain-PV_seg-White_method-B_desc-pred_SPIM.nii.gz')],
                review: { ...review, data: { complete: true, results: [{ valid: true }, { valid: true }] } },
            },
        ],
    ])('is false when %s', (_, change) => {
        expect(areFilesReady({ ...ready, ...change })).toBe(false);
    });
});

describe('isTeamStepComplete', () => {
    it('needs a team, a description and access', () => {
        expect(isTeamStepComplete('Team', 'Method', true)).toBe(true);
        expect(isTeamStepComplete(' ', 'Method', true)).toBe(false);
        expect(isTeamStepComplete('Team', ' ', true)).toBe(false);
        expect(isTeamStepComplete('Team', 'Method', false)).toBe(false);
    });
});

describe('canContinue', () => {
    const open = { locked: false, teamStepComplete: false, filesReady: false, ready: false };

    it('checks the rule for the current step', () => {
        expect(canContinue({ ...open, step: 0, teamStepComplete: true })).toBe(true);
        expect(canContinue({ ...open, step: 0, filesReady: true, ready: true })).toBe(false);
        expect(canContinue({ ...open, step: 1, filesReady: true })).toBe(true);
        expect(canContinue({ ...open, step: 1, teamStepComplete: true, ready: true })).toBe(false);
        expect(canContinue({ ...open, step: 2, ready: true })).toBe(true);
        expect(canContinue({ ...open, step: 2, teamStepComplete: true, filesReady: true })).toBe(false);
    });

    it('is false while locked', () => {
        expect(canContinue({ step: 0, locked: true, teamStepComplete: true, filesReady: true, ready: true })).toBe(
            false
        );
    });
});

describe('submissionActionLabel', () => {
    it('names the next action, or shows work in progress', () => {
        expect(submissionActionLabel(0, false)).toBe('Continue');
        expect(submissionActionLabel(1, false)).toBe('Review submission');
        expect(submissionActionLabel(2, false)).toBe('Start validation');
        expect(submissionActionLabel(1, true)).toBe('Working…');
    });
});

describe('modalFooterHint', () => {
    it('picks the hint for the dialog state', () => {
        expect(modalFooterHint(true, 'evaluation')).toMatch(/Keep this browser tab open/);
        expect(modalFooterHint(false, 'submission')).toMatch(/Your draft stays here/);
        expect(modalFooterHint(false, 'evaluation', batch('a', { files: [row()], status: 'complete' }))).toMatch(
            /finish any pending uploads/
        );
        expect(modalFooterHint(false, 'evaluation', batch('a', { status: 'complete' }))).toMatch(/results are saved/);
        expect(modalFooterHint(false, 'evaluation', batch('a'))).toMatch(/check back for updates/);
        expect(modalFooterHint(false, 'evaluation', batch('a', { files: [row({ status: 'queued' })] }))).toMatch(
            /check back for updates/
        );
        expect(modalFooterHint(false, 'evaluation', batch('a', { files: [row({ status: 'queued' }), row()] }))).toMatch(
            /finish any pending uploads/
        );
        expect(modalFooterHint(false, 'evaluation')).toMatch(/check back for updates/);
    });
});

describe('withSubmittedBatch', () => {
    it('puts a submitted batch first until the list includes it', () => {
        const submitted = batch('new');
        expect(withSubmittedBatch([batch('old')], submitted).map((item) => item.id)).toEqual(['new', 'old']);
        expect(withSubmittedBatch(undefined, submitted)).toEqual([submitted]);
    });

    it('keeps the list as it is when it has the batch or nothing was submitted', () => {
        const loaded = [batch('old'), batch('new', { status: 'complete' })];
        expect(withSubmittedBatch(loaded, batch('new'))).toBe(loaded);
        expect(withSubmittedBatch(loaded)).toBe(loaded);
        expect(withSubmittedBatch(undefined)).toEqual([]);
    });
});

describe('completedBatchKey', () => {
    it('joins the sorted ids of complete batches', () => {
        const batches = [batch('b', { status: 'complete' }), batch('c'), batch('a', { status: 'complete' })];
        expect(completedBatchKey(batches)).toBe('a,b');
        expect(completedBatchKey([batch('c')])).toBe('');
    });
});
