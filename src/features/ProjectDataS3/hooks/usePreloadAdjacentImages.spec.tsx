import { renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { S3Item } from '../s3.helpers';
import usePreloadAdjacentImages from './usePreloadAdjacentImages';

const preloadImage = vi.hoisted(() => vi.fn());
vi.mock('@/lib/imageCache', () => ({ imageCache: { preloadImage } }));
vi.mock('../s3.helpers', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../s3.helpers')>()),
    getS3Url: (_project: unknown, bucket: string, path: string, name: string) => `${bucket}/${path}${name}`,
}));

const files: S3Item[] = ['a.png', 'b.txt', 'c.png'].map((name) => ({
    name,
    path: name,
    type: 'file',
    selected: false,
}));
const options = { files, currentFileIndex: 1, bucketName: 'bk', currentPath: 'p/', project: undefined };

afterEach(() => vi.clearAllMocks());

it('preloads the neighbouring images', () => {
    preloadImage.mockResolvedValue(undefined);
    renderHook(() => usePreloadAdjacentImages({ ...options, isOpen: true }));
    expect(preloadImage.mock.calls.map((c) => c[0])).toEqual(['bk/p/c.png', 'bk/p/a.png']);
});

it('does nothing while closed or with a single file', () => {
    renderHook(() => usePreloadAdjacentImages({ ...options, isOpen: false }));
    renderHook(() => usePreloadAdjacentImages({ ...options, isOpen: true, files: [files[0]] }));
    expect(preloadImage).not.toHaveBeenCalled();
});

it('swallows preload failures', async () => {
    preloadImage.mockRejectedValue(new Error('nope'));
    renderHook(() => usePreloadAdjacentImages({ ...options, isOpen: true }));
    await Promise.resolve();
    expect(preloadImage).toHaveBeenCalledTimes(2);
});
