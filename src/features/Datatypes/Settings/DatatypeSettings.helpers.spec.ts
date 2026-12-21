import { IDataType } from '@/domains/datatype/Datatype.model';
import { describe, expect, it } from 'vitest';
import {
    DatatypeEditDraft,
    toDatatypeEditDraft,
    toDatatypeUpdateBody,
    validateDatatypeEditDraft,
} from './DatatypeSettings.helpers';

function buildDraft(overrides: Partial<DatatypeEditDraft> = {}): DatatypeEditDraft {
    return {
        _id: 'dt-1',
        name: 'neuro/anat/t1w',
        desc: 'T1 weighted',
        readme: '# About',
        admins: ['admin-1'],
        files: [{ id: 't1', desc: 'volume', required: true, kind: 'file', name: 't1.nii.gz' }],
        datatype_tags: [{ datatype_tag: 'acpc', desc: 'aligned' }],
        validator: 'brainlife/validator-neuro-anat-t1w',
        validator_branch: 'master',
        groupAnalysis: false,
        uis: ['ui-1'],
        samples: ['ds-1'],
        bidsText: '',
        ...overrides,
    };
}

describe('toDatatypeEditDraft', () => {
    it('returns null without an id', () => {
        expect(toDatatypeEditDraft({ name: 'neuro/anat/t1w' })).toBeNull();
    });

    it('normalizes files, tags, visualizers, and bids', () => {
        const datatype: IDataType = {
            _id: 'dt-1',
            name: 'neuro/dwi',
            files: [
                { _id: 'file-1', id: 'dwi', filename: 'dwi.nii.gz', ext: '.nii.gz', required: true, desc: 'volume' },
                { id: 'bvecs', dirname: 'bvecs', required: false },
            ],
            datatype_tags: ['raw-tag', { _id: 'tag-1', datatype_tag: 'single-shell', desc: 'one shell' }],
            uis: ['ui-string', { _id: 'ui-1', name: 'NiiVue' }],
            bids: {
                _id: 'bids-1',
                derivatives: 'dwi',
                maps: [{ _id: 'map-1', src: 'dwi.nii.gz', dest: 'dwi.nii.gz' }],
            },
            samples: ['ds-1', ''],
        };

        const draft = toDatatypeEditDraft(datatype);
        expect(draft?.files).toEqual([
            {
                _id: 'file-1',
                ext: '.nii.gz',
                id: 'dwi',
                desc: 'volume',
                required: true,
                kind: 'file',
                name: 'dwi.nii.gz',
            },
            { id: 'bvecs', desc: '', required: false, kind: 'directory', name: 'bvecs' },
        ]);
        expect(draft?.datatype_tags).toEqual([
            { datatype_tag: 'raw-tag', desc: '' },
            { datatype_tag: 'single-shell', desc: 'one shell' },
        ]);
        expect(draft?.uis).toEqual(['ui-string', 'ui-1']);
        expect(draft?.samples).toEqual(['ds-1']);
        expect(draft?.bidsText).toContain('"derivatives": "dwi"');
    });
});

describe('validateDatatypeEditDraft', () => {
    it('accepts a complete draft', () => {
        expect(validateDatatypeEditDraft(buildDraft())).toBeNull();
    });

    it('requires a name, an administrator, a validator prefix, and a unique file id or name', () => {
        expect(validateDatatypeEditDraft(buildDraft({ name: '  ' }))).toBe('Please enter a datatype name');
        expect(validateDatatypeEditDraft(buildDraft({ admins: [] }))).toBe('Please select at least one administrator');
        expect(validateDatatypeEditDraft(buildDraft({ validator: 'org/repo' }))).toBe(
            'Validator must start with brainlife/validator-'
        );
        expect(validateDatatypeEditDraft(buildDraft({ files: [{ ...buildDraft().files[0], id: 't1.nii' }] }))).toBe(
            'Datatype file id (t1.nii) must not contain a period'
        );
        expect(validateDatatypeEditDraft(buildDraft({ files: [{ ...buildDraft().files[0], name: ' ' }] }))).toBe(
            'Specify a filename or directory name for each entry'
        );
        expect(
            validateDatatypeEditDraft(
                buildDraft({
                    files: [
                        { id: 't1', desc: '', required: true, kind: 'file', name: 't1.nii.gz' },
                        { id: ' t1 ', desc: '', required: false, kind: 'directory', name: 'masks' },
                    ],
                })
            )
        ).toBe('Datatype file id (t1) must be unique');
    });

    it('requires bids export to be empty or a derivatives object with maps', () => {
        expect(validateDatatypeEditDraft(buildDraft({ bidsText: '  ' }))).toBeNull();
        expect(validateDatatypeEditDraft(buildDraft({ bidsText: '{ "derivatives": "dwi", "maps": [] }' }))).toBeNull();
        expect(
            validateDatatypeEditDraft(
                buildDraft({
                    bidsText: '{ "derivatives": "dwi", "maps": [{ "src": "dwi.nii.gz", "dest": "dwi.nii.gz" }] }',
                })
            )
        ).toBeNull();
        expect(
            validateDatatypeEditDraft(
                buildDraft({
                    bidsText:
                        '{ "derivatives": "dwi", "maps": [{ "src": "dwi.nii.gz", "dest": "dwi.nii.gz", "json": "dwi.json" }] }',
                })
            )
        ).toBeNull();
        expect(validateDatatypeEditDraft(buildDraft({ bidsText: '[' }))).toBe('BIDS export is not valid JSON');
        expect(validateDatatypeEditDraft(buildDraft({ bidsText: '[]' }))).toBe('BIDS export must be a JSON object');
        expect(validateDatatypeEditDraft(buildDraft({ bidsText: '{ "derivatives": "anat" }' }))).toBe(
            'BIDS export maps must be an array'
        );
        expect(
            validateDatatypeEditDraft(
                buildDraft({
                    bidsText: '{ "derivatives": "", "maps": [{ "src": "dwi.nii.gz", "dest": "dwi.nii.gz" }] }',
                })
            )
        ).toBe('BIDS export derivatives must be a non-empty string');
        expect(
            validateDatatypeEditDraft(
                buildDraft({
                    bidsText: '{ "derivatives": "dwi", "maps": [null] }',
                })
            )
        ).toBe('BIDS map 1 must be an object');
        expect(
            validateDatatypeEditDraft(
                buildDraft({
                    bidsText: '{ "derivatives": "dwi", "maps": [{ "dest": "dwi.nii.gz" }] }',
                })
            )
        ).toBe('BIDS map 1 needs a non-empty src');
        expect(
            validateDatatypeEditDraft(
                buildDraft({
                    bidsText: '{ "derivatives": "dwi", "maps": [{ "src": "dwi.nii.gz" }] }',
                })
            )
        ).toBe('BIDS map 1 needs a non-empty dest');
        expect(
            validateDatatypeEditDraft(
                buildDraft({
                    bidsText:
                        '{ "derivatives": "dwi", "maps": [{ "src": "dwi.nii.gz", "dest": "dwi.nii.gz", "json": 1 }] }',
                })
            )
        ).toBe('BIDS map 1 json must be a string');
    });
});

describe('toDatatypeUpdateBody', () => {
    it('stores a filename or dirname, keeps file _id and ext, and clears an empty bids spec', () => {
        const body = toDatatypeUpdateBody(
            buildDraft({
                files: [
                    {
                        _id: 'file-1',
                        ext: '.nii.gz',
                        id: ' t1 ',
                        desc: 'volume',
                        required: true,
                        kind: 'file',
                        name: 't1.nii.gz',
                    },
                    { id: 'masks', desc: '', required: false, kind: 'directory', name: 'masks' },
                ],
                datatype_tags: [
                    { datatype_tag: ' acpc ', desc: 'aligned' },
                    { datatype_tag: ' ', desc: 'skip' },
                ],
                bidsText: '  ',
            })
        );

        expect(body.files).toEqual([
            { _id: 'file-1', ext: '.nii.gz', id: 't1', desc: 'volume', required: true, filename: 't1.nii.gz' },
            { id: 'masks', desc: '', required: false, dirname: 'masks' },
        ]);
        expect(body.datatype_tags).toEqual([{ datatype_tag: 'acpc', desc: 'aligned' }]);
        expect(body.bids).toBeNull();
    });

    it('parses a bids object onto the update body', () => {
        const body = toDatatypeUpdateBody(
            buildDraft({
                bidsText:
                    '{ "derivatives": "dwi", "maps": [{ "src": "dwi.nii.gz", "dest": "dwi.nii.gz", "json": "dwi.json" }] }',
            })
        );
        expect(body.bids).toEqual({
            derivatives: 'dwi',
            maps: [{ src: 'dwi.nii.gz', dest: 'dwi.nii.gz', json: 'dwi.json' }],
        });
    });
});
