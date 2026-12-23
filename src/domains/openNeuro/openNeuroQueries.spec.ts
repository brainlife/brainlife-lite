import { QueryClient } from '@tanstack/react-query';
import plainHttp from '@/lib/plainHttp';
import { describe, expect, it, vi } from 'vitest';
import { ICollection } from '@/domains/collection/Collection.model';
import { openNeuroSizesQuery, openNeuroSnapshotKey } from './openNeuroQueries';

vi.mock('@/lib/plainHttp', () => ({ default: { post: vi.fn() } }));

describe('OpenNeuro snapshot sizes', () => {
    it('keeps available sizes when other datasets are missing, deleted, or restricted', async () => {
        vi.mocked(plainHttp.post).mockReset();
        vi.mocked(plainHttp.post).mockResolvedValue({
            data: {
                errors: [
                    { message: 'Not Found' },
                    { message: 'Dataset ds000002 has been deleted. Reason: duplicate dataset.' },
                    { message: 'You do not have access to read this dataset.' },
                    { message: 'Dataset ds000003 does not exist.' },
                ],
                data: {
                    s0: { summary: { size: 695387419 } },
                    s1: { summary: { size: 0 } },
                    s2: null,
                },
            },
        });
        const client = new QueryClient();
        const collections = ['ds001420/00002', 'ds000001/1.0.0', 'ds000002/missing'].map(
            (path) => ({ path: `OpenNeuro/${path}` }) as ICollection
        );
        const query = openNeuroSizesQuery(collections);
        expect(await client.fetchQuery(query)).toEqual({ 'ds001420/00002': 695387419, 'ds000001/1.0.0': 0 });
        expect(vi.mocked(plainHttp.post).mock.calls[0][1]).toEqual({ query: expect.stringContaining('tag: "00002"') });
        await client.fetchQuery(query);
        expect(plainHttp.post).toHaveBeenCalledTimes(1);
        client.clear();
    });
    it('does not substitute a latest snapshot for an unknown version', () => {
        expect(openNeuroSnapshotKey({ path: 'OpenNeuro/ds000001' })).toBeUndefined();
        expect(openNeuroSnapshotKey({ path: 'datasets.datalad.org/study', version: '1' })).toBeUndefined();
    });
    it('rejects upstream errors instead of treating failures as zero sizes', async () => {
        vi.mocked(plainHttp.post).mockResolvedValue({ data: { errors: [{ message: 'Unavailable' }] } });
        const client = new QueryClient();
        await expect(
            client.fetchQuery({ ...openNeuroSizesQuery([{ path: 'OpenNeuro/ds1/1' } as ICollection]), retry: false })
        ).rejects.toThrow('could not be loaded');
        client.clear();
    });
});
