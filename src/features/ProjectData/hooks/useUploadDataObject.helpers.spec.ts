import { IDataType } from '@/models/App.model';
import { ITask } from '@/models/Instance.model';
import { describe, expect, it } from 'vitest';
import { FMAP_DATATYPE_ID } from '../ProjectData.consts';
import {
    buildFinalizeUploadPayload,
    filterUploadDatatypes,
    getArchivedDatasetId,
    getUploadFiles,
    hasAllRequiredFiles,
    isValidSidecar,
} from './useUploadDataObject.helpers';

const dwi: IDataType = {
    _id: 'dwi-id',
    name: 'neuro/dwi',
    desc: 'Diffusion MRI',
    files: [
        { id: 'dwi', required: true, ext: 'nii.gz', filename: 'dwi.nii.gz' },
        { id: 'bvecs', required: true, ext: 'bvecs', filename: 'dwi.bvecs' },
        { id: 'bvals', required: false, ext: 'bvals', filename: 'dwi.bvals' },
    ],
};

const fmap: IDataType = {
    _id: FMAP_DATATYPE_ID,
    name: 'neuro/fmap',
    files: [
        { id: 'phasediff', required: true },
        { id: 'phasediff_json', required: false },
        { id: 'epi1', required: true },
        { id: 'epi2', required: true },
    ],
};

describe('getUploadFiles', () => {
    it('returns the datatype files followed by the optional sidecar', () => {
        expect(getUploadFiles(dwi, 0).map((file) => file.id)).toEqual(['dwi', 'bvecs', 'bvals', 'sidecar']);
    });

    it('marks only the sidecar as metadata', () => {
        const files = getUploadFiles(dwi, 0);
        expect(files.filter((file) => file.id === 'sidecar')).toHaveLength(1);
        expect(files.find((file) => file.id === 'sidecar')?.required).toBe(false);
    });

    it('limits fmap files to the selected sub-type', () => {
        expect(getUploadFiles(fmap, 0).map((file) => file.id)).toEqual(['phasediff', 'phasediff_json', 'sidecar']);
        expect(getUploadFiles(fmap, 3).map((file) => file.id)).toEqual(['epi1', 'epi2', 'sidecar']);
    });

    it('returns no files without a datatype', () => {
        expect(getUploadFiles(null, 0)).toEqual([]);
    });
});

describe('hasAllRequiredFiles', () => {
    it('is false while a required file is missing', () => {
        expect(hasAllRequiredFiles(getUploadFiles(dwi, 0), ['dwi'])).toBe(false);
    });

    it('is true once every required file is uploaded, ignoring optional ones', () => {
        expect(hasAllRequiredFiles(getUploadFiles(dwi, 0), ['dwi', 'bvecs'])).toBe(true);
    });
});

describe('isValidSidecar', () => {
    it('accepts empty text and valid JSON objects', () => {
        expect(isValidSidecar('')).toBe(true);
        expect(isValidSidecar('{"a": 1}')).toBe(true);
    });

    it('rejects malformed JSON', () => {
        expect(isValidSidecar('{nope')).toBe(false);
    });
});

describe('buildFinalizeUploadPayload', () => {
    const base = {
        taskId: 'task-1',
        datatypeId: 'dwi-id',
        description: 'my scan',
        uploadedFileIds: ['dwi', 'bvecs'],
        datatypeTags: ['acpc_aligned'],
        annotations: ['pilot'],
        subject: 'sub-01',
        session: '',
        sidecarText: '',
    };

    it('maps annotations to tags and points at the upload subdirectory', () => {
        expect(buildFinalizeUploadPayload(base)).toEqual({
            task: 'task-1',
            subdir: 'upload',
            datatype: 'dwi-id',
            desc: 'my scan',
            fileids: ['dwi', 'bvecs'],
            datatype_tags: ['acpc_aligned'],
            tags: ['pilot'],
            meta: { subject: 'sub-01' },
        });
    });

    it('drops empty metadata values', () => {
        expect(buildFinalizeUploadPayload({ ...base, session: '' }).meta).not.toHaveProperty('session');
        expect(buildFinalizeUploadPayload({ ...base, session: 'ses-1' }).meta).toEqual({
            subject: 'sub-01',
            session: 'ses-1',
        });
    });

    it('merges the sidecar over subject and session', () => {
        const payload = buildFinalizeUploadPayload({ ...base, sidecarText: '{"RepetitionTime": 2, "subject": "x"}' });
        expect(payload.meta).toEqual({ subject: 'x', RepetitionTime: 2 });
    });
});

describe('filterUploadDatatypes', () => {
    const datatypes = [dwi, fmap];

    it('returns everything for an empty query', () => {
        expect(filterUploadDatatypes(datatypes, '  ')).toEqual(datatypes);
    });

    it('matches name and description case-insensitively', () => {
        expect(filterUploadDatatypes(datatypes, 'FMAP')).toEqual([fmap]);
        expect(filterUploadDatatypes(datatypes, 'diffusion')).toEqual([dwi]);
    });
});

describe('getArchivedDatasetId', () => {
    const archive = (overrides: Partial<ITask>): ITask => ({
        service: 'brainlife/app-archive',
        deps_config: [{ task: 'validation-1' }],
        config: { datasets: [{ dataset_id: 'dataset-9' }] },
        ...overrides,
    });

    it('returns the dataset created by the archive of the validation task', () => {
        expect(getArchivedDatasetId(archive({}), 'validation-1')).toBe('dataset-9');
    });

    it('ignores archives of other tasks and other services', () => {
        expect(getArchivedDatasetId(archive({ deps_config: [{ task: 'other' }] }), 'validation-1')).toBeUndefined();
        expect(getArchivedDatasetId(archive({ service: 'brainlife/app-noop' }), 'validation-1')).toBeUndefined();
    });
});
