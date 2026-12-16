import { QueryClient } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import { publicationQueries } from './publicationQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
beforeEach(() => {
    mocks.get.mockReset();
});

const client = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });

it("lists a visualization's files, empty when none are listed", async () => {
    mocks.get.mockResolvedValue({ data: {} });
    await expect(client().fetchQuery(publicationQueries.visualizationFiles('pub', 'g', 1))).resolves.toEqual([]);
    expect(mocks.get.mock.calls[0][0]).toMatch(/pub\/pub\/viz-data-list\/g\/1$/);
});

it('reads the images named in a visualization manifest', async () => {
    mocks.get.mockResolvedValue({ data: { images: [{ filename: 'a.png' }] } });
    await expect(
        client().fetchQuery(publicationQueries.visualizationImages('pub', 'g', 1, 'images.json'))
    ).resolves.toEqual([{ filename: 'a.png' }]);
    expect(mocks.get.mock.calls[0][0]).toMatch(/viz-data\/g\/1\/images\.json$/);
});

it('reads the Zarr address from a pointer file as trimmed text', async () => {
    mocks.get.mockResolvedValue({ data: ' s3://bucket/image.zarr\n' });
    await expect(
        client().fetchQuery(publicationQueries.visualizationZarrPointer('pub', 'g', 1, 'cloud_url'))
    ).resolves.toBe('s3://bucket/image.zarr');
    expect(mocks.get).toHaveBeenCalledWith(expect.stringMatching(/cloud_url$/), { responseType: 'text' });
});
