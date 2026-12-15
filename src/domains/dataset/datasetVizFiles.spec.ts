import axiosInstance from '@/app/axios.config';
import { afterEach, expect, it, vi } from 'vitest';
import { listDatasetVizFiles } from './datasetVizFiles';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
afterEach(() => vi.resetAllMocks());

it('lists the viewer files of one dataset', async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({ data: { files: [{ name: 't1.nii.gz', size: 3 }] } });
    await expect(listDatasetVizFiles('d1')).resolves.toEqual([{ name: 't1.nii.gz', size: 3 }]);
    expect(axiosInstance.get).toHaveBeenCalledWith(expect.stringMatching(/dataset\/d1\/viz-list$/));
});

it('treats a missing file list as empty', async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({ data: {} });
    await expect(listDatasetVizFiles('d1')).resolves.toEqual([]);
});
