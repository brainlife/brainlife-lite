import { describe, expect, it } from 'vitest';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { externalNiftiSource, externalNiftiNeuroglancerUrl } from './externalNifti.utils';

const dataset = (url: string, slot = 'mask') =>
    ({
        storage: 'external',
        datatype: { name: 'neuro/mask' },
        storage_config: { provider: 'dandi', access: { url }, files: [{ id: slot }] },
    }) as unknown as IDataset;
describe('external NIfTI file sources', () => {
    it('requires a registered mask slot and a supported public provider URL', () => {
        expect(() => externalNiftiSource(dataset('https://example.org/file'))).toThrow(/unsupported/);
        expect(() => externalNiftiSource(dataset('https://dandiarchive.s3.amazonaws.com/blob', 'image'))).toThrow(
            /no registered/
        );
        expect(externalNiftiSource({ storage: 's3fs' } as IDataset)).toBeNull();
    });
    it('supplies explicit gzip and NIfTI codecs to Neuroglancer without inventing voxel dimensions', () => {
        const source = externalNiftiSource(dataset('https://dandiarchive.s3.amazonaws.com/blobs/id'))!;
        const state = JSON.parse(decodeURIComponent(externalNiftiNeuroglancerUrl(source).split('#!')[1]));
        expect(state.layers[0].source).toBe(source.fileUrl + '|gzip:|nifti:');
        expect(state.dimensions).toBeUndefined();
    });
    it.each([
        ['neuro/mask', 'mask'],
        ['neuro/microscopy/nifti', 'image'],
        ['neuro/anat/t1w', undefined],
    ])('reads the file slot of a %s dataset', (name, slot) => {
        const external = { ...dataset('https://dandiarchive.s3.amazonaws.com/blob', slot), datatype: { name } };
        expect(externalNiftiSource(external as IDataset)?.slot).toBe(slot);
    });
});
