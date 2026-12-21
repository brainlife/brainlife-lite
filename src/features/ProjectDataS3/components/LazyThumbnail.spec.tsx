import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LazyThumbnail from './LazyThumbnail';

const mocks = vi.hoisted(() => ({
    cached: new Set<string>(),
    pending: new Map<string, { resolve: () => void; reject: () => void }>(),
}));
vi.mock('@/lib/imageCache', () => ({
    imageCache: {
        isCached: (url: string) => mocks.cached.has(url),
        getCached: (url: string) => (mocks.cached.has(url) ? ({ src: url } as HTMLImageElement) : null),
        preloadImage: (url: string) =>
            new Promise<HTMLImageElement>((resolve, reject) => {
                mocks.pending.set(url, {
                    resolve: () => {
                        mocks.cached.add(url);
                        resolve({ src: url } as HTMLImageElement);
                    },
                    reject: () => reject(new Error('failed')),
                });
            }),
    },
}));

const renderThumbnail = (src: string, onLoad = vi.fn()) =>
    render(<LazyThumbnail src={src} alt={src} fileName="photo.png" isVisible onLoad={onLoad} />);

afterEach(() => {
    mocks.cached.clear();
    mocks.pending.clear();
});

describe('LazyThumbnail', () => {
    it('shows a cached image on the first render and tells the parent it loaded', () => {
        mocks.cached.add('https://img/a.png');
        const onLoad = vi.fn();
        const { container } = renderThumbnail('https://img/a.png', onLoad);
        expect(container.querySelector('.MuiSkeleton-root')).toBeNull();
        expect(screen.getByRole('img')).toHaveAttribute('src', 'https://img/a.png');
        expect(onLoad).toHaveBeenCalledTimes(1);
    });

    it('shows the image once an uncached load finishes', async () => {
        renderThumbnail('https://img/a.png');
        expect(screen.queryByRole('img')).toBeNull();
        await act(async () => mocks.pending.get('https://img/a.png')!.resolve());
        expect(screen.getByRole('img')).toHaveAttribute('src', 'https://img/a.png');
    });

    it('never shows the old image when the old load finishes after the source changed', async () => {
        const { rerender } = renderThumbnail('https://img/a.png');
        rerender(<LazyThumbnail src="https://img/b.png" alt="b" fileName="photo.png" isVisible />);
        await act(async () => mocks.pending.get('https://img/a.png')!.resolve());
        expect(screen.queryByRole('img')).toBeNull();
        await act(async () => mocks.pending.get('https://img/b.png')!.resolve());
        expect(screen.getByRole('img')).toHaveAttribute('src', 'https://img/b.png');
    });

    it('waits for a new source to load instead of reusing the last result', async () => {
        const { rerender } = renderThumbnail('https://img/a.png');
        await act(async () => mocks.pending.get('https://img/a.png')!.resolve());
        rerender(<LazyThumbnail src="https://img/b.png" alt="b" fileName="photo.png" isVisible />);
        expect(screen.queryByRole('img')).toBeNull();
    });

    it('does not tell the parent about a load that finished after the source changed', async () => {
        const onLoad = vi.fn();
        const { rerender } = renderThumbnail('https://img/a.png', onLoad);
        rerender(<LazyThumbnail src="https://img/b.png" alt="b" fileName="photo.png" isVisible onLoad={onLoad} />);
        await act(async () => mocks.pending.get('https://img/a.png')!.resolve());
        expect(onLoad).not.toHaveBeenCalled();
    });

    it('shows an error when the load fails', async () => {
        renderThumbnail('https://img/a.png');
        await act(async () => mocks.pending.get('https://img/a.png')!.reject());
        expect(screen.getByText('Error')).toBeInTheDocument();
    });
});
