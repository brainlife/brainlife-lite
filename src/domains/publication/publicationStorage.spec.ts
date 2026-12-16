import axiosInstance from '@/app/axios.config';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { listPublicationS3Level, signedPublicationDownloadUrl } from './publicationStorage';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
afterEach(() => vi.resetAllMocks());

describe('listPublicationS3Level', () => {
    it('names the group by id when it has one', async () => {
        vi.mocked(axiosInstance.get).mockResolvedValue({ data: { folders: [], files: [] } });
        await listPublicationS3Level('pub', { groupId: 'g1', groupIndex: 2 }, 'data/', undefined);
        expect(axiosInstance.get).toHaveBeenCalledWith(expect.stringMatching(/pub\/s3view$/), {
            signal: undefined,
            params: { pubId: 'pub', groupId: 'g1', prefix: 'data/' },
        });
    });

    it('falls back to the group index and passes the continuation token', async () => {
        vi.mocked(axiosInstance.get).mockResolvedValue({ data: {} });
        await listPublicationS3Level('pub', { groupIndex: 2 }, 'data/', 'next');
        expect(vi.mocked(axiosInstance.get).mock.calls[0][1]?.params).toEqual({
            pubId: 'pub',
            groupIdx: 2,
            prefix: 'data/',
            continuationToken: 'next',
        });
    });
});

describe('signedPublicationDownloadUrl', () => {
    it('returns the signed URL for one file', async () => {
        vi.mocked(axiosInstance.get).mockResolvedValue({ data: { url: 'https://signed.example/file' } });
        const signal = new AbortController().signal;
        await expect(signedPublicationDownloadUrl('pub', { groupId: 'g1' }, 'data/a.nii', signal)).resolves.toBe(
            'https://signed.example/file'
        );
        expect(axiosInstance.get).toHaveBeenCalledWith(expect.stringMatching(/pub\/s3download$/), {
            signal,
            params: { pubId: 'pub', groupId: 'g1', key: 'data/a.nii' },
        });
    });

    it('fails when the server returns no URL', async () => {
        vi.mocked(axiosInstance.get).mockResolvedValue({ data: {} });
        await expect(signedPublicationDownloadUrl('pub', { groupId: 'g1' }, 'data/a.nii')).rejects.toThrow(
            'No download URL is available.'
        );
    });
});
