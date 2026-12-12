import { describe, expect, it } from 'vitest';
import type { IProject } from '@/domains/project/Project.model';
import type { IDataset } from '@/domains/dataset/Dataset.model';
import { generateZarrVectorsViewerUrl, isZarrVectorsDatatype } from './zarrVectors.utils';

const datatype = '6aa856c784691735460e3bc4';
const state = (dataset: IDataset, project?: Parameters<typeof generateZarrVectorsViewerUrl>[1]) =>
    JSON.parse(decodeURIComponent(generateZarrVectorsViewerUrl(dataset, project).split('#!')[1]));

describe('Zarr Vectors viewer', () => {
    it('restricts the viewer to the registered datatype', () => {
        expect(isZarrVectorsDatatype(datatype)).toBe(true);
        expect(isZarrVectorsDatatype({ name: 'neuro/track/zarr-vectors' })).toBe(true);
        expect(isZarrVectorsDatatype({ name: 'neuro/ome-zarr' })).toBe(false);
        expect(() => generateZarrVectorsViewerUrl({ datatype: 'other' })).toThrow('requires a Zarr Vectors');
    });
    it('opens an archived store with an explicit vector format and encoded S3 key', () => {
        const dataset = { datatype, storage: 's3fs', storage_config: { bucket: 'bucket', prefix: 'project/sub 01/' } };
        expect(generateZarrVectorsViewerUrl(dataset)).toMatch(/^https:\/\/zarr-vectors-viewer.web.app\/#!/);
        expect(state(dataset)).toMatchObject({
            layers: [{ type: 'auto', source: 's3://bucket/project/sub%2001/vectors.zarrvectors/|zarr-vectors:' }],
            layout: '4panel-alt',
        });
    });
    it('uses the legacy archive location when storage metadata is absent', () => {
        expect(state({ datatype, storage: 's3fs', project: 'project', _id: 'dataset' }).layers[0].source).toBe(
            's3://brainlife/archive/project/dataset/vectors.zarrvectors/|zarr-vectors:'
        );
    });
    it('resolves registered stores relative to their source project', () => {
        const dataset = {
            datatype,
            storage: 'external',
            storage_config: {
                provider: 's3-project',
                locator: { bucket: 'source-bucket' },
                files: [{ id: 'store', kind: 'prefix', source_path: 'tracts.zarrvectors/' }],
            },
        } as unknown as IDataset;
        expect(
            state(dataset, { _id: 'project', storage_config: { prefix: 'source/' } } as IProject).layers[0].source
        ).toBe('s3://source-bucket/source/tracts.zarrvectors/|zarr-vectors:');
        expect(() => generateZarrVectorsViewerUrl(dataset)).toThrow('no registered S3');
    });
    it('does not invent a location for unsupported storage', () => {
        expect(() => generateZarrVectorsViewerUrl({ datatype, storage: 'external' })).toThrow('no registered S3');
    });
});
