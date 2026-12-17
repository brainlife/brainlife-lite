import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getSampleWindow, sampleOmeZarrChannels, sampleOmeZarrScalar } from './omeZarrSampling.utils';

interface FakeChunk {
    data: ArrayLike<number>;
    shape: number[];
    stride: number[];
}

interface FakeArray {
    shape: number[];
    chunks: number[];
    getChunk: ReturnType<typeof vi.fn<(coordinates: number[]) => Promise<FakeChunk>>>;
}

const zarr = vi.hoisted(() => ({ open: vi.fn(), storeUrls: [] as string[] }));
vi.mock('zarrita', () => ({
    FetchStore: class {
        constructor(url: string) {
            zarr.storeUrls.push(url);
        }
    },
    open: zarr.open,
}));

const fakeArray = (shape: number[], chunks: number[], chunk: (coordinates: number[]) => FakeChunk): FakeArray => {
    const array = { shape, chunks, getChunk: vi.fn(async (coordinates: number[]) => chunk(coordinates)) };
    zarr.open.mockResolvedValue(array);
    return array;
};

beforeEach(() => {
    zarr.open.mockReset();
    zarr.storeUrls.length = 0;
});

describe('getSampleWindow', () => {
    it('needs at least eight finite values', () => {
        expect(getSampleWindow([1, 2, 3, 4, 5, 6, 7])).toBeUndefined();
        expect(getSampleWindow([1, 2, 3, 4, 5, 6, 7, NaN, Infinity])).toBeUndefined();
    });

    it('has no window for a constant signal', () => {
        expect(getSampleWindow(new Array(50).fill(5))).toBeUndefined();
    });

    it('trims the outer half percent at each end', () => {
        const values = Array.from({ length: 200 }, (_, index) => 200 - index);

        expect(getSampleWindow(values)).toMatchObject({ start: 2, end: 200 });
    });

    it('pins the score to 32 bins', () => {
        expect(getSampleWindow(Array.from({ length: 32 }, (_, index) => index))?.score).toBe(5);
    });

    it('counts values below the trimmed start in the first bin', () => {
        const values = [-100, ...Array.from({ length: 399 }, (_, index) => (index % 2 ? 10 : 0))];
        const low = 201 / 400;
        const high = 199 / 400;

        expect(getSampleWindow(values)).toMatchObject({ start: 0, end: 10 });
        expect(getSampleWindow(values)?.score).toBeCloseTo(-(low * Math.log2(low) + high * Math.log2(high)), 10);
    });

    it('falls back to the full range when the trimmed range is flat', () => {
        const values = [10, ...new Array(298).fill(5), 0];

        expect(getSampleWindow(values)).toMatchObject({ start: 0, end: 10 });
    });

    it('scores a two-level signal at one bit and a spread signal higher', () => {
        expect(getSampleWindow([0, 0, 0, 0, 10, 10, 10, 10])).toEqual({ start: 0, end: 10, score: 1 });
        expect(getSampleWindow(Array.from({ length: 16 }, (_, index) => index))).toEqual({
            start: 0,
            end: 15,
            score: 4,
        });
    });
});

describe('sampleOmeZarrChannels', () => {
    it('samples each channel from one middle chunk', async () => {
        const data = [...Array.from({ length: 16 }, (_, index) => index), ...new Array(16).fill(5)];
        const array = fakeArray([2, 8, 8], [2, 4, 4], () => ({ data, shape: [2, 4, 4], stride: [16, 4, 1] }));

        const samples = await sampleOmeZarrChannels('https://example.org/s.zarr/', '0', 0, 2);

        expect(zarr.storeUrls).toEqual(['https://example.org/s.zarr/0/']);
        expect(zarr.open).toHaveBeenCalledWith(expect.anything(), { kind: 'array' });
        expect(array.getChunk).toHaveBeenCalledTimes(1);
        expect(array.getChunk).toHaveBeenCalledWith([0, 1, 1]);
        expect([...samples.entries()]).toEqual([[0, { start: 0, end: 15, score: 4 }]]);
    });

    it('reads each channel chunk once and stops after eight chunks', async () => {
        const data = Array.from({ length: 16 }, (_, index) => index);
        const array = fakeArray([12, 4, 4], [1, 4, 4], () => ({ data, shape: [1, 4, 4], stride: [16, 4, 1] }));

        const samples = await sampleOmeZarrChannels('https://example.org/s.zarr/', '0', 0, 12);

        expect(array.getChunk).toHaveBeenCalledTimes(8);
        expect(array.getChunk.mock.calls.map(([coordinates]) => coordinates[0])).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
        expect([...samples.keys()]).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    });

    it('keeps using a cached chunk after reading eight', async () => {
        const data = Array.from({ length: 32 }, (_, index) => index % 16);
        const array = fakeArray([20, 4, 4], [2, 4, 4], () => ({ data, shape: [2, 4, 4], stride: [16, 4, 1] }));

        const samples = await sampleOmeZarrChannels('https://example.org/s.zarr/', '0', 0, 20);

        expect(array.getChunk).toHaveBeenCalledTimes(8);
        expect(samples.size).toBe(16);
    });

    it('samples a channel axis that is not the outermost axis', async () => {
        const data = Array.from({ length: 16 }, (_, index) => (index % 2 ? 100 + index : index));
        fakeArray([8, 2], [8, 2], () => ({ data, shape: [8, 2], stride: [2, 1] }));

        const samples = await sampleOmeZarrChannels('https://example.org/s.zarr/', '0', 1, 2);

        expect(samples.get(0)).toMatchObject({ start: 0, end: 14 });
        expect(samples.get(1)).toMatchObject({ start: 101, end: 115 });
    });

    it('samples at most 32 channels', async () => {
        const data = Array.from({ length: 40 * 8 }, (_, index) => index % 8);
        const array = fakeArray([40, 8], [40, 8], () => ({ data, shape: [40, 8], stride: [8, 1] }));

        const samples = await sampleOmeZarrChannels('https://example.org/s.zarr/', '0', 0, 40);

        expect(array.getChunk).toHaveBeenCalledTimes(1);
        expect(samples.size).toBe(32);
    });

    it('skips chunks over two million values', async () => {
        const array = fakeArray([2, 2000, 1000], [2, 1000, 1001], () => {
            throw new Error('should not read');
        });

        expect((await sampleOmeZarrChannels('https://example.org/s.zarr/', '0', 0, 2)).size).toBe(0);
        expect(array.getChunk).not.toHaveBeenCalled();
    });

    it('returns no samples when the store cannot be read', async () => {
        zarr.open.mockRejectedValue(new Error('403'));

        expect((await sampleOmeZarrChannels('https://example.org/s.zarr/', '0', 0, 2)).size).toBe(0);
    });
});

describe('sampleOmeZarrScalar', () => {
    it('ignores the padding past the edge of the array', async () => {
        const data = [...Array.from({ length: 10 }, (_, index) => index), ...new Array(6).fill(1000)];
        const array = fakeArray([5, 2], [8, 2], () => ({ data, shape: [8, 2], stride: [2, 1] }));

        const window = await sampleOmeZarrScalar('https://example.org/s.zarr/', '3');

        expect(zarr.storeUrls).toEqual(['https://example.org/s.zarr/3/']);
        expect(array.getChunk).toHaveBeenCalledWith([0, 0]);
        expect(window).toMatchObject({ start: 0, end: 9 });
    });

    it('reads the chunk in the middle of the array', async () => {
        const data = Array.from({ length: 16 }, (_, index) => index);
        const array = fakeArray([12, 12], [4, 4], () => ({ data, shape: [4, 4], stride: [4, 1] }));

        await sampleOmeZarrScalar('https://example.org/s.zarr/', '0');

        expect(array.getChunk).toHaveBeenCalledWith([1, 1]);
    });

    it('subsamples a large chunk to about 100,000 values', async () => {
        const data = Float64Array.from({ length: 200_000 }, (_, index) => (index % 2 ? 1e9 : index));
        fakeArray([200_000], [200_000], () => ({ data, shape: [200_000], stride: [1] }));

        expect(await sampleOmeZarrScalar('https://example.org/s.zarr/', '0')).toMatchObject({
            start: 1000,
            end: 199_000,
        });
    });

    it('skips chunks over twenty million values', async () => {
        const array = fakeArray([5000, 5000], [5000, 4001], () => {
            throw new Error('should not read');
        });

        expect(await sampleOmeZarrScalar('https://example.org/s.zarr/', '0')).toBeUndefined();
        expect(array.getChunk).not.toHaveBeenCalled();
    });

    it('returns nothing when the chunk cannot be read', async () => {
        fakeArray([4, 4], [4, 4], () => {
            throw new Error('codec');
        });

        expect(await sampleOmeZarrScalar('https://example.org/s.zarr/', '0')).toBeUndefined();
    });
});
