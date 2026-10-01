import { describe, expect, it } from 'vitest';
import { stagedNiftiSource } from './stagedNifti.utils';
const source = {
    taskId: 'task',
    datatype: 'neuro/mask',
    subdir: 'output',
    apiUrl: 'https://amaretti.example/api/',
    token: 'secret',
};
describe('staged NIfTI URLs', () => {
    it('uses mask defaults and retains authenticated staged paths', () => {
        expect(stagedNiftiSource(source)).toEqual({
            fileUrl: 'https://amaretti.example/api/task/download/task/output/mask.nii.gz?at=secret',
            fileName: 'mask.nii.gz',
            isMask: true,
        });
    });
    it('does not attach credentials to an external mapped volume', () => {
        expect(stagedNiftiSource({ ...source, files: { mask: 'https://provider.example/blob' } })?.fileUrl).toBe(
            'https://provider.example/blob'
        );
    });
    it('leaves unsupported datatypes on their existing route', () => {
        expect(stagedNiftiSource({ ...source, datatype: 'neuro/csd' })).toBeNull();
    });
});
