import { IDataType } from '@/domains/datatype/Datatype.model';
import { S3InspectionItem } from '@/domains/taskFile/useInspectS3Selection';
import { describe, expect, it } from 'vitest';
import type { S3Item } from '../s3.helpers';
import {
    basename,
    buildS3VirtualDatasets,
    getInspectionChip,
    getInspectionKindLabel,
    getRegisterErrorMessage,
    getRegistrationError,
    getSlotCandidates,
    getSuggestedMapping,
    initialMapping,
} from './MapS3DataToDatatypeDialog.helpers';

const file = (path: string): S3Item => ({ name: basename(path), path, type: 'file', selected: true });
const folder = (path: string): S3Item => ({ name: basename(path), path, type: 'folder', selected: true });

const anatomy: IDataType = {
    _id: 'dt1',
    name: 'neuro/anat',
    files: [
        { id: 't1', filename: 't1.nii.gz', required: true },
        { id: 'mask', ext: '.png', required: false },
        { id: 'dir', dirname: 'raw', required: false },
    ],
};

const inspection = (overrides: Partial<S3InspectionItem> = {}): S3InspectionItem => ({
    path: 'a',
    kind: 'object',
    confidence: 0,
    evidence: [],
    suggestions: [],
    ...overrides,
});

describe('basename', () => {
    it('returns the last path part, ignoring a trailing slash', () => {
        expect(basename('data/sub/file.txt')).toBe('file.txt');
        expect(basename('data/folder/')).toBe('folder');
    });

    it('returns the input when there are no parts', () => {
        expect(basename('/')).toBe('/');
    });
});

describe('getSlotCandidates', () => {
    const items = [file('a.txt'), folder('b/')];

    it('offers folders for a dirname slot and files otherwise', () => {
        expect(getSlotCandidates({ id: 'd', dirname: 'raw', required: false }, items)).toEqual([items[1]]);
        expect(getSlotCandidates({ id: 'f', required: false }, items)).toEqual([items[0]]);
    });
});

describe('initialMapping', () => {
    it('returns an empty mapping without a datatype', () => {
        expect(initialMapping(null, [file('a.txt')])).toEqual({});
    });

    it('matches by exact filename, then by extension, case-insensitively', () => {
        const items = [file('data/other.txt'), file('data/T1.NII.GZ'), file('data/brain.PNG'), folder('data/raw/')];
        expect(initialMapping(anatomy, items)).toEqual({
            t1: 'data/T1.NII.GZ',
            mask: 'data/brain.PNG',
            dir: '',
        });
        expect(initialMapping({ files: [{ id: 'dir', dirname: 'raw', required: true }] }, items)).toEqual({
            dir: 'data/raw/',
        });
    });

    it('falls back to the candidate at the slot position, or empty', () => {
        const items = [file('x.txt'), file('y.txt')];
        expect(initialMapping(anatomy, items)).toEqual({ t1: 'x.txt', mask: 'y.txt', dir: '' });
    });

    it('matches a datatype filename written in capitals', () => {
        const datatype: IDataType = { files: [{ id: 't1', filename: 'T1.NII.GZ', required: true }] };
        expect(initialMapping(datatype, [file('a.txt'), file('data/t1.nii.gz')])).toEqual({ t1: 'data/t1.nii.gz' });
    });

    it('accepts an extension written without a dot', () => {
        const datatype: IDataType = { files: [{ id: 'img', ext: 'tif', required: true }] };
        expect(initialMapping(datatype, [file('a.txt'), file('b.tif')])).toEqual({ img: 'b.tif' });
    });

    it('uses an empty key for a slot without an id', () => {
        expect(initialMapping({ files: [{ required: true }] }, [file('a.txt')])).toEqual({ '': 'a.txt' });
    });
});

describe('getSuggestedMapping', () => {
    const items = [file('t1.nii.gz'), file('mask.png'), file('other.png')];

    it('returns null when nothing is suggested', () => {
        expect(getSuggestedMapping([inspection()], items)).toBeNull();
    });

    it('picks the most confident suggestion and lays its mapping over the initial one', () => {
        const low: IDataType = { _id: 'low', files: [{ id: 'x', required: true }] };
        const result = getSuggestedMapping(
            [
                inspection({ suggestions: [{ datatype: low, confidence: 0.2, mapping: {} }] }),
                inspection({
                    suggestions: [
                        {
                            datatype: anatomy,
                            confidence: 0.9,
                            mapping: { mask: { kind: 'object', path: 'other.png' } },
                        },
                    ],
                }),
            ],
            items
        );
        expect(result).toEqual({
            datatype: anatomy,
            mapping: { t1: 't1.nii.gz', mask: 'other.png', dir: '' },
        });
    });

    it('handles a suggestion without a mapping', () => {
        const datatype: IDataType = { _id: 'd', files: [{ id: 'x', required: true }] };
        const result = getSuggestedMapping(
            [inspection({ suggestions: [{ datatype, confidence: 1 } as never] })],
            items
        );
        expect(result).toEqual({ datatype, mapping: { x: 't1.nii.gz' } });
    });
});

describe('buildS3VirtualDatasets', () => {
    const noDetails = { subject: '', session: '', description: '' };

    it('returns nothing when the datatype has no files', () => {
        expect(buildS3VirtualDatasets({ _id: 'd', files: [] }, {}, [file('a')], noDetails)).toEqual([]);
        expect(buildS3VirtualDatasets(null, {}, [file('a')], noDetails)).toEqual([]);
    });

    it('makes one dataset per matching item for a single-file datatype', () => {
        const datatype: IDataType = { files: [{ id: 'img', required: true }] };
        const items = [file('data/a.tif'), folder('data/sub/'), file('data/b.tif')];
        expect(buildS3VirtualDatasets(datatype, {}, items, noDetails)).toEqual([
            { files: [{ id: 'img', path: 'data/a.tif' }], desc: 'a.tif', meta: {} },
            { files: [{ id: 'img', path: 'data/b.tif' }], desc: 'b.tif', meta: {} },
        ]);
    });

    it('uses folders for a single-folder datatype and trims the details', () => {
        const datatype: IDataType = { files: [{ id: 'zarr', dirname: 'z', required: true }] };
        const items = [file('a.tif'), folder('data/x.zarr/')];
        expect(
            buildS3VirtualDatasets(datatype, {}, items, { subject: ' s1 ', session: ' ses ', description: ' d ' })
        ).toEqual([
            { files: [{ id: 'zarr', path: 'data/x.zarr/' }], desc: 'd', meta: { subject: 's1', session: 'ses' } },
        ]);
    });

    it('makes one dataset from the mapped slots for a multi-file datatype', () => {
        expect(
            buildS3VirtualDatasets(anatomy, { t1: 'a.nii.gz', mask: '', dir: 'raw/' }, [], {
                ...noDetails,
                subject: 'sub-1',
            })
        ).toEqual([
            {
                files: [
                    { id: 't1', path: 'a.nii.gz' },
                    { id: 'dir', path: 'raw/' },
                ],
                desc: 'neuro/anat dataset',
                meta: { subject: 'sub-1', session: undefined },
            },
        ]);
    });

    it('falls back to "S3 dataset" without a datatype name, and prefers the description', () => {
        const datatype: IDataType = { files: anatomy.files };
        expect(buildS3VirtualDatasets(datatype, {}, [], noDetails)[0].desc).toBe('S3 dataset');
        expect(buildS3VirtualDatasets(datatype, {}, [], { ...noDetails, description: 'mine' })[0].desc).toBe('mine');
    });
});

describe('getRegistrationError', () => {
    it('asks for a file when a single-file datatype has no files selected', () => {
        expect(getRegistrationError([{ id: 'img', required: true }], {}, [folder('a/')])).toBe(
            'Select at least one file for this datatype.'
        );
    });

    it('asks for a folder when a single-folder datatype has no folders selected', () => {
        expect(getRegistrationError([{ id: 'z', dirname: 'z', required: true }], {}, [file('a')])).toBe(
            'Select at least one folder for this datatype.'
        );
    });

    it('passes a single-file datatype with a matching item, even when unmapped', () => {
        expect(getRegistrationError([{ id: 'img', required: true }], {}, [file('a')])).toBe('');
    });

    it('names the first required slot without a mapping', () => {
        expect(getRegistrationError(anatomy.files || [], { mask: 'm.png' }, [])).toBe(
            'Choose a file or folder for “t1”.'
        );
    });

    it('passes a multi-file datatype when every required slot is mapped', () => {
        expect(getRegistrationError(anatomy.files || [], { t1: 't1.nii.gz' }, [])).toBe('');
        expect(getRegistrationError([], {}, [])).toBe('');
    });
});

describe('getRegisterErrorMessage', () => {
    it('joins the server errors first, then the message, then a default', () => {
        const withData = (data: unknown) => ({ response: { data } });
        expect(getRegisterErrorMessage(withData({ errors: ['a', 'b'], message: 'm' }))).toBe('a, b');
        expect(getRegisterErrorMessage(withData({ errors: [], message: 'm' }))).toBe('m');
        expect(getRegisterErrorMessage(withData({}))).toBe('Could not add the selected data.');
        expect(getRegisterErrorMessage(new Error('x'))).toBe('Could not add the selected data.');
    });
});

describe('getInspectionKindLabel', () => {
    it('names each kind', () => {
        expect(getInspectionKindLabel('ome-zarr')).toBe('OME-Zarr');
        expect(getInspectionKindLabel('zarr')).toBe('Zarr');
        expect(getInspectionKindLabel('object')).toBe('File');
        expect(getInspectionKindLabel('unknown-prefix')).toBe('Folder');
    });
});

describe('getInspectionChip', () => {
    it('shows a valid OME-Zarr first', () => {
        expect(
            getInspectionChip(
                inspection({
                    validation: {
                        ome_zarr: { valid: true, errors: [], warnings: [] },
                        tiff: { valid: true, kind: 'tiff' },
                    },
                })
            )
        ).toEqual({ color: 'success', label: 'OME-Zarr' });
    });

    it('labels a valid TIFF or BigTIFF, and an invalid TIFF', () => {
        expect(getInspectionChip(inspection({ validation: { tiff: { valid: true, kind: 'tiff' } } }))).toEqual({
            color: 'success',
            label: 'TIFF',
        });
        expect(getInspectionChip(inspection({ validation: { tiff: { valid: true, kind: 'bigtiff' } } }))).toEqual({
            color: 'success',
            label: 'BigTIFF',
        });
        expect(
            getInspectionChip(
                inspection({ validation: { tiff: { valid: false, kind: null } }, suggestions: [{} as never] })
            )
        ).toEqual({ color: 'warning', label: 'Invalid TIFF' });
    });

    it('marks a suggestion before an OME-Zarr that needs review', () => {
        const omeInvalid = { ome_zarr: { valid: false, errors: [], warnings: [] } };
        expect(getInspectionChip(inspection({ validation: omeInvalid, suggestions: [{} as never] }))).toEqual({
            color: 'success',
            label: 'Suggested',
        });
        expect(getInspectionChip(inspection({ validation: omeInvalid }))).toEqual({
            color: 'warning',
            label: 'Needs review',
        });
    });

    it('shows nothing without validation or suggestions', () => {
        expect(getInspectionChip(inspection())).toBeNull();
    });
});
