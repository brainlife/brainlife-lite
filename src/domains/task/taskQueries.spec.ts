import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { taskQueries } from './taskQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
beforeEach(() => {
    mocks.get.mockReset();
});

const fetchPreflight = () => new QueryClient().fetchQuery(taskQueries.viewerPreflight('task 1'));
const rejectWith = (status: number, data: unknown = {}) =>
    mocks.get.mockImplementation(async () => {
        throw { isAxiosError: true, response: { status, data } };
    });

describe('viewerPreflight', () => {
    it('returns the report the worker wrote', async () => {
        mocks.get.mockResolvedValue({ data: { state: 'ready' } });
        await expect(fetchPreflight()).resolves.toEqual({ state: 'ready' });
        expect(mocks.get.mock.calls[0][0]).toMatch(/task\/download\/task%201\/mrview-preflight\.json$/);
    });

    it.each([404, 409, 503])('waits (null) while the report is missing with HTTP %s', async (status) => {
        rejectWith(status);
        await expect(fetchPreflight()).resolves.toBeNull();
    });

    it('waits when the server reports a missing file as HTTP 500', async () => {
        rejectWith(500, { message: 'ENOENT: no such file' });
        await expect(fetchPreflight()).resolves.toBeNull();
    });

    it('fails when a non-500 error mentions a missing file', async () => {
        rejectWith(502, { message: 'ENOENT: no such file' });
        await expect(fetchPreflight()).rejects.toMatchObject({ response: { status: 502 } });
    });

    it('fails on any other server error', async () => {
        rejectWith(500, { message: 'boom' });
        await expect(fetchPreflight()).rejects.toMatchObject({ response: { status: 500 } });
    });

    it('is off until there is a task', () => {
        expect(taskQueries.viewerPreflight('').enabled).toBe(false);
    });
});
