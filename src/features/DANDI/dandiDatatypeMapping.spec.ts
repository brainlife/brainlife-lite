import { describe, expect, it } from 'vitest';
import {
    canRegisterDandiAsset,
    DANDI_NIFTI_DATATYPES,
    isDandiNiftiDatatype,
    suggestedDandiDatatype,
} from './dandiDatatypeMapping';

describe('DANDI datatype mappings', () => {
    it.each(['MR271', 'NPBB328'])('suggests separate image and mask types for %s', (subject) => {
        const prefix = `derivatives/micr/sub-${subject}/sub-${subject}_stain-NEFH_seg-GM_desc-`;
        expect(suggestedDandiDatatype('000724', `${prefix}raw_SPIM.nii.gz`)).toBe(DANDI_NIFTI_DATATYPES[0].id);
        expect(suggestedDandiDatatype('000724', `${prefix}gt_SPIM.nii.gz`)).toBe(DANDI_NIFTI_DATATYPES[1].id);
        expect(suggestedDandiDatatype('000725', `${prefix}gt_SPIM.nii.gz`)).toBeUndefined();
    });

    it('registers NWB and NIfTI assets and rejects unsupported formats', () => {
        expect(suggestedDandiDatatype('000724', 'derivatives/dwi/sub-I58_desc-preproc_dwi.nii.gz')).toBeUndefined();
        expect(canRegisterDandiAsset('image.nii.gz')).toBe(true);
        expect(canRegisterDandiAsset('IMAGE.NII.GZ')).toBe(true);
        expect(canRegisterDandiAsset('recording.nwb')).toBe(true);
        expect(canRegisterDandiAsset('recording.NWB')).toBe(true);
        expect(canRegisterDandiAsset('image.zarr')).toBe(false);
        expect(canRegisterDandiAsset('dataset_description.json')).toBe(false);
    });

    it('accepts only the known NIfTI datatype ids', () => {
        expect(isDandiNiftiDatatype()).toBe(false);
        expect(isDandiNiftiDatatype('unregistered')).toBe(false);
        expect(isDandiNiftiDatatype(DANDI_NIFTI_DATATYPES[0].id)).toBe(true);
        expect(isDandiNiftiDatatype(DANDI_NIFTI_DATATYPES[1].id)).toBe(true);
    });
});
