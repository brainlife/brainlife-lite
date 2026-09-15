import { describe, expect, it } from 'vitest';
import { canRegisterDandiAsset, DANDI_NIFTI_DATATYPES, suggestedDandiDatatype } from './dandiDatatypeMapping';

describe('DANDI datatype mappings', () => {
    it.each(['MR271', 'NPBB328'])('suggests separate image and mask types for %s', (subject) => {
        const prefix = `derivatives/micr/sub-${subject}/sub-${subject}_stain-NEFH_seg-GM_desc-`;
        expect(suggestedDandiDatatype('000724', `${prefix}raw_SPIM.nii.gz`)).toBe(DANDI_NIFTI_DATATYPES[0].id);
        expect(suggestedDandiDatatype('000724', `${prefix}gt_SPIM.nii.gz`)).toBe(DANDI_NIFTI_DATATYPES[1].id);
        expect(suggestedDandiDatatype('000725', `${prefix}gt_SPIM.nii.gz`)).toBeUndefined();
    });

    it('requires explicit mapping for other NIfTI and does not accept unsupported formats', () => {
        expect(suggestedDandiDatatype('000724', 'derivatives/dwi/sub-I58_desc-preproc_dwi.nii.gz')).toBeUndefined();
        expect(canRegisterDandiAsset('image.nii.gz')).toBe(false);
        expect(canRegisterDandiAsset('image.nii.gz', 'unregistered')).toBe(false);
        expect(canRegisterDandiAsset('image.nii.gz', DANDI_NIFTI_DATATYPES[0].id)).toBe(true);
        expect(canRegisterDandiAsset('image.zarr', DANDI_NIFTI_DATATYPES[0].id)).toBe(false);
        expect(canRegisterDandiAsset('recording.nwb')).toBe(true);
    });
});
