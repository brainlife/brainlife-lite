import { describe, expect, it } from 'vitest';
import type { IDataset } from '@/models/Dataset.model';
import { referenceDatasetView, referenceSourceProjectId } from './referenceDataset';

describe('copied reference display', () => {
    const source = {
        provider: 's3-project',
        locator: { project: 'source-project', bucket: 'bucket' },
        files: [{ id: 'zarr', kind: 'prefix', source_path: 'image.ome.zarr/' }],
    };
    it('unwraps legacy references without changing destination identity or source locator', () => {
        const copy = {
            _id: 'copy',
            project: 'destination',
            storage: 'copy',
            storage_config: { storage: 'external', storage_config: source },
        } as unknown as IDataset;
        const result = referenceDatasetView(copy)!;
        expect(result.storage).toBe('external');
        expect(result._id).toBe('copy');
        expect(result.project).toBe('destination');
        expect(referenceSourceProjectId(result)).toBe('source-project');
        expect(copy.storage).toBe('copy');
    });
    it('uses the original project for new external copies', () => {
        expect(
            referenceSourceProjectId({ project: 'destination', storage_config: source } as unknown as IDataset)
        ).toBe('source-project');
    });
    it('leaves materialized copies unchanged', () => {
        const copy = { storage: 'copy', storage_config: { storage: 's3fs' } } as IDataset;
        expect(referenceDatasetView(copy)).toBe(copy);
    });
    it('leaves malformed and cyclic wrappers unchanged', () => {
        const wrapper: Record<string, unknown> = { storage: 'copy' };
        wrapper.storage_config = wrapper;
        const copy = { storage: 'copy', storage_config: wrapper } as IDataset;
        expect(referenceDatasetView(copy)).toBe(copy);
    });
});
