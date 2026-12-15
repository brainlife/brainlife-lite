import { QueryClient } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import { datatypeQueries } from './datatypeQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
beforeEach(() => {
    mocks.get.mockReset();
});

it('reads one datatype with its visualizers, without counting apps', async () => {
    mocks.get.mockResolvedValue({ data: { datatypes: [{ _id: 'dt', name: 'neuro/tcks' }] } });
    await expect(new QueryClient().fetchQuery(datatypeQueries.withVisualizers('dt'))).resolves.toEqual({
        _id: 'dt',
        name: 'neuro/tcks',
    });
    expect(mocks.get.mock.calls[0][0]).toMatch(/datatype$/);
    expect(mocks.get.mock.calls[0][1].params).toEqual({
        find: JSON.stringify({ _id: 'dt' }),
        populate: 'uis',
        limit: 1,
    });
});

it('is null when the datatype does not exist', async () => {
    mocks.get.mockResolvedValue({ data: {} });
    await expect(new QueryClient().fetchQuery(datatypeQueries.withVisualizers('missing'))).resolves.toBeNull();
});
