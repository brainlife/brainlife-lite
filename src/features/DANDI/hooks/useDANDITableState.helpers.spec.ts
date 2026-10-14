import { describe, expect, it } from 'vitest';
import {
    bidsIdentity,
    directoryFromPath,
    fileTypeFromPath,
    globFromFilters,
    subjectSessionLabel,
} from './useDANDITableState.helpers';

describe('directoryFromPath', () => {
    it('prefixes a slash and drops the filename', () => {
        expect(directoryFromPath('sub-01/ses-01/sub-01_ses-01_ecephys.nwb')).toBe('/sub-01/ses-01');
        expect(directoryFromPath('derivatives/micr/sub-MR271/sub-MR271_stain-NEFH_SPIM.nii.gz')).toBe(
            '/derivatives/micr/sub-MR271'
        );
    });

    it('keeps an existing leading slash and uses / for a root file', () => {
        expect(directoryFromPath('/sub-01/file.nwb')).toBe('/sub-01');
        expect(directoryFromPath('dataset_description.json')).toBe('/');
    });
});

describe('fileTypeFromPath', () => {
    it('prefers known neuroimaging extensions over a generic last-dot split', () => {
        expect(fileTypeFromPath('sub-01/anat/sub-01_T1w.nii.gz')).toBe('nii.gz');
        expect(fileTypeFromPath('sub-01/anat/sub-01_T1w.nii')).toBe('nii');
        expect(fileTypeFromPath('assets/image.zarr')).toBe('zarr');
        expect(fileTypeFromPath('sub-01/ecephys/recording.nwb')).toBe('nwb');
    });

    it('falls back to the last extension or unknown', () => {
        expect(fileTypeFromPath('dataset_description.json')).toBe('json');
        expect(fileTypeFromPath('participants.tsv')).toBe('tsv');
        expect(fileTypeFromPath('README')).toBe('unknown');
        expect(fileTypeFromPath('')).toBe('unknown');
    });
});

describe('bidsIdentity', () => {
    it('extracts subject and session from BIDS path segments', () => {
        expect(bidsIdentity('sub-01/ses-02/ecephys/sub-01_ses-02_ecephys.nwb')).toEqual({
            subject: '01',
            session: '02',
        });
        expect(bidsIdentity('derivatives/micr/sub-MR271/sub-MR271_stain-NEFH_SPIM.nii.gz')).toEqual({
            subject: 'MR271',
            session: undefined,
        });
        expect(bidsIdentity('dataset_description.json')).toEqual({
            subject: undefined,
            session: undefined,
        });
    });

    it('strips a duplicated subject prefix from the session id', () => {
        expect(bidsIdentity('sub-MR271/ses-MR271-01/file.nwb')).toEqual({
            subject: 'MR271',
            session: '01',
        });
    });
});

describe('subjectSessionLabel', () => {
    it('joins subject and session the same way the table groups them', () => {
        expect(subjectSessionLabel('sub-01/ses-02/ecephys/sub-01_ses-02_ecephys.nwb')).toBe('01 / 02');
        expect(subjectSessionLabel('derivatives/micr/sub-MR271/sub-MR271_stain-NEFH_SPIM.nii.gz')).toBe('MR271');
        expect(subjectSessionLabel('dataset_description.json')).toBe('');
    });
});

describe('globFromFilters', () => {
    it('builds a glob from search, file type, or both', () => {
        expect(globFromFilters('sub-01', 'nwb')).toBe('*sub-01*.nwb');
        expect(globFromFilters('  sub-01  ', '')).toBe('*sub-01*');
        expect(globFromFilters('', 'nii.gz')).toBe('*.nii.gz');
        expect(globFromFilters('', '')).toBeUndefined();
    });

    it('strips glob metacharacters from the search term', () => {
        expect(globFromFilters('sub*01?[a]\\', 'nwb')).toBe('*sub01a*.nwb');
    });
});
