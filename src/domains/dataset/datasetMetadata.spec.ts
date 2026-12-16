import axiosInstance from '@/app/axios.config';
import { afterEach, expect, it, vi } from 'vitest';
import { fetchDatasetCohortsByIds, fetchDatasetMetadataByIds } from './datasetMetadata';

vi.mock('@/app/axios.config', () => ({ default: { post: vi.fn() } }));
afterEach(() => vi.resetAllMocks());

it('looks up metadata for the given datasets', async () => {
    vi.mocked(axiosInstance.post).mockResolvedValue({ data: { byDataset: { a: { subject: '01' } } } });
    await expect(fetchDatasetMetadataByIds(['a'])).resolves.toEqual({ a: { subject: '01' } });
    expect(axiosInstance.post).toHaveBeenCalledWith(expect.stringMatching(/dataset\/meta-by-ids$/), {
        datasetIds: ['a'],
    });
});

it('looks up cohorts, empty when the server sends none', async () => {
    vi.mocked(axiosInstance.post).mockResolvedValue({ data: {} });
    await expect(fetchDatasetCohortsByIds(['a'])).resolves.toEqual({});
    expect(axiosInstance.post).toHaveBeenCalledWith(expect.stringMatching(/dataset\/cohorts-by-keys$/), {
        datasetIds: ['a'],
    });
});
