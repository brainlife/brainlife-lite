import { QueryClient } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import { dashboardQueries } from './dashboardQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock('@/axios.config', () => ({ default: { get: mocks.get, post: mocks.post } }));
const base = import.meta.env.VITE_WAREHOUSE_API_URL;
beforeEach(() => {
    mocks.get.mockReset();
    mocks.post.mockReset();
});

it('requests the summary', async () => {
    mocks.get.mockResolvedValue({ data: { version: 1 } });
    const result = await new QueryClient().fetchQuery(dashboardQueries.summary('p1'));
    expect(result).toEqual({ version: 1 });
    expect(mocks.get.mock.calls[0][0]).toBe(`${base}dashboard/p1/summary`);
});
it('resolves a 404 summary to null', async () => {
    mocks.get.mockRejectedValue({ isAxiosError: true, response: { status: 404 } });
    expect(await new QueryClient().fetchQuery(dashboardQueries.summary('p1'))).toBeNull();
});
it('throws other summary errors and does not retry a refusal', async () => {
    mocks.get.mockRejectedValue({ isAxiosError: true, response: { status: 403 } });
    await expect(new QueryClient().fetchQuery(dashboardQueries.summary('p1'))).rejects.toBeTruthy();
    expect(mocks.get).toHaveBeenCalledTimes(1);
});
it('retries the summary unless refused', () => {
    const retry = dashboardQueries.summary('p1').retry as (count: number, error: unknown) => boolean;
    expect(retry(0, { response: { status: 401 } })).toBe(false);
    expect(retry(0, { response: { status: 500 } })).toBe(true);
});
it('keeps file and optionalFile in separate cache entries', () => {
    expect(dashboardQueries.optionalFile('p1', 'a.json').queryKey).not.toEqual(
        dashboardQueries.file('p1', 'a.json').queryKey
    );
});
it('requests a file by path', async () => {
    mocks.get.mockResolvedValue({ data: { measures: [] } });
    await new QueryClient().fetchQuery(dashboardQueries.file('p1', 'tractmeasures/c/index.json'));
    expect(mocks.get.mock.calls[0][0]).toBe(`${base}dashboard/p1/file/tractmeasures/c/index.json`);
});
it('requests conmat meta', async () => {
    mocks.get.mockResolvedValue({ data: {} });
    await new QueryClient().fetchQuery(dashboardQueries.conmatMeta('p1', 'c', 'h'));
    expect(mocks.get.mock.calls[0][0]).toBe(`${base}dashboard/p1/file/conmat/c/h/meta.json`);
});
it('reads the full median as a Float32Array', async () => {
    const buf = new Float32Array([1, 2, NaN]).buffer;
    mocks.get.mockResolvedValue({ data: buf });
    const result = await new QueryClient().fetchQuery(dashboardQueries.conmatMedianFull('p1', 'c', 'h', 'm'));
    expect(result).toBeInstanceOf(Float32Array);
    expect(result.length).toBe(3);
    expect(mocks.get.mock.calls[0][0]).toBe(`${base}dashboard/p1/conmat/c/h/m/median`);
    expect(mocks.get.mock.calls[0][1]).toMatchObject({ responseType: 'arraybuffer' });
});
it('posts the subjects for a partial median and sorts the key', async () => {
    mocks.post.mockResolvedValue({ data: { n: 1, median: [0.5] } });
    const options = dashboardQueries.conmatMedian('p1', 'c', 'h', 'm', ['b|', 'a|']);
    expect(options.queryKey).toEqual(['dashboard', 'p1', 'conmat', 'c', 'h', 'm', 'median', 'subjects', ['a|', 'b|']]);
    const result = await new QueryClient().fetchQuery(options);
    expect(result).toEqual({ n: 1, median: [0.5] });
    expect(mocks.post.mock.calls[0][0]).toBe(`${base}dashboard/p1/conmat/c/h/m/median`);
    expect(mocks.post.mock.calls[0][1]).toEqual({ subjects: ['a|', 'b|'] });
});
it('posts dataset ids for a median of picked runs', async () => {
    mocks.post.mockResolvedValue({ data: { n: 1, median: [0.5] } });
    await new QueryClient().fetchQuery(dashboardQueries.conmatMedian('p1', 'c', 'h', 'm', ['d2', 'd1'], 'datasets'));
    expect(mocks.post.mock.calls[0][1]).toEqual({ datasets: ['d1', 'd2'] });
});
it('requests one edge', async () => {
    mocks.get.mockResolvedValue({ data: { subjects: [] } });
    await new QueryClient().fetchQuery(dashboardQueries.conmatEdge('p1', 'c', 'h', 'm', 2, 3));
    expect(mocks.get.mock.calls[0][0]).toBe(`${base}dashboard/p1/conmat/c/h/m/edge`);
    expect(mocks.get.mock.calls[0][1]).toMatchObject({ params: { i: 2, j: 3 } });
});
it('encodes path segments', async () => {
    mocks.get.mockResolvedValue({ data: {} });
    await new QueryClient().fetchQuery(dashboardQueries.conmatEdge('p1', 'c', 'h', 'a/b', 0, 0));
    expect(mocks.get.mock.calls[0][0]).toBe(`${base}dashboard/p1/conmat/c/h/a%2Fb/edge`);
});
it('resolves a 404 optional file to null and throws other errors', async () => {
    mocks.get.mockRejectedValue({ isAxiosError: true, response: { status: 404 } });
    expect(await new QueryClient().fetchQuery(dashboardQueries.optionalFile('p1', 'a.json'))).toBeNull();
    mocks.get.mockRejectedValue({ isAxiosError: true, response: { status: 500 } });
    await expect(new QueryClient().fetchQuery(dashboardQueries.optionalFile('p1', 'a.json'))).rejects.toBeTruthy();
});
