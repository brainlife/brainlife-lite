import axiosInstance from '@/app/axios.config';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { listPublicationS3Level, loadPublicationS3Level, signedPublicationDownloadUrl } from './publicationStorage';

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

describe('loadPublicationS3Level', () => {
    const xml = (body: string) => `<ListBucketResult>${body}</ListBucketResult>`;
    const textResponse = (body: string) => ({ ok: true, status: 200, text: async () => body });

    it('collects every page from the publication API and marks folders and files', async () => {
        vi.mocked(axiosInstance.get)
            .mockResolvedValueOnce({
                data: {
                    folders: [{ name: 'a', key: 'p/a/' }],
                    files: [],
                    isTruncated: true,
                    nextContinuationToken: 't1',
                },
            })
            .mockResolvedValueOnce({ data: { files: [{ name: 'f', key: 'p/f' }] } });
        const level = await loadPublicationS3Level({ publicationId: 'pub', group: { groupId: 'g' }, prefix: 'p/' });
        expect(level.folders).toEqual([{ name: 'a', key: 'p/a/', isFile: false, isFolder: true }]);
        expect(level.files).toEqual([{ name: 'f', key: 'p/f', isFile: true, isFolder: false }]);
        expect(axiosInstance.get).toHaveBeenLastCalledWith(
            expect.stringMatching(/pub\/s3view$/),
            expect.objectContaining({ params: { pubId: 'pub', groupId: 'g', prefix: 'p/', continuationToken: 't1' } })
        );
    });

    it('lists the public bucket page by page', async () => {
        const fetchMock = vi
            .fn()
            .mockResolvedValueOnce(
                textResponse(
                    xml(
                        '<Contents><Key>p/a.txt</Key><Size>1</Size></Contents><IsTruncated>true</IsTruncated><NextContinuationToken>a b</NextContinuationToken>'
                    )
                )
            )
            .mockResolvedValueOnce(textResponse(xml('<Contents><Key>p/b.txt</Key><Size>2</Size></Contents>')));
        vi.stubGlobal('fetch', fetchMock);
        const level = await loadPublicationS3Level({ bucketName: 'bkt', group: {}, prefix: 'p/' });
        expect(level.files.map((file) => file.name)).toEqual(['a.txt', 'b.txt']);
        expect(fetchMock.mock.calls[0][0]).toBe('https://bkt.s3.amazonaws.com/?list-type=2&prefix=p%2F&delimiter=/');
        expect(fetchMock.mock.calls[1][0]).toContain('&continuation-token=a%20b');
        vi.unstubAllGlobals();
    });

    it('does not follow a continuation token when the listing is not truncated', async () => {
        vi.mocked(axiosInstance.get)
            .mockResolvedValueOnce({ data: { nextContinuationToken: 't' } })
            .mockResolvedValueOnce({ data: {} });
        await loadPublicationS3Level({ publicationId: 'pub', group: {}, prefix: 'p/' });
        expect(axiosInstance.get).toHaveBeenCalledTimes(1);
    });

    it('returns an empty level when there is no publication and no bucket', async () => {
        await expect(loadPublicationS3Level({ group: {}, prefix: 'p/' })).resolves.toEqual({ folders: [], files: [] });
    });

    it('fails when the bucket answers with an error status', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 403 }));
        await expect(loadPublicationS3Level({ bucketName: 'bkt', group: {}, prefix: 'p/' })).rejects.toThrow(
            'Failed to load S3 objects (403)'
        );
        vi.unstubAllGlobals();
    });

    it('fails when a truncated listing repeats its token or gives none', async () => {
        vi.mocked(axiosInstance.get).mockResolvedValue({ data: { isTruncated: true, nextContinuationToken: 't' } });
        await expect(loadPublicationS3Level({ publicationId: 'pub', group: {}, prefix: 'p/' })).rejects.toThrow(
            'The file listing is incomplete. Please try again.'
        );
        vi.mocked(axiosInstance.get).mockResolvedValue({ data: { isTruncated: true } });
        await expect(loadPublicationS3Level({ publicationId: 'pub', group: {}, prefix: 'p/' })).rejects.toThrow(
            'The file listing is incomplete. Please try again.'
        );
    });
});
