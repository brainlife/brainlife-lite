import { act, renderHook } from '@testing-library/react';
import { useHeatmapImages } from './useHeatmapImages';

const manifest = Array.from({ length: 10 }, (_, index) => ({ id: `i${index}` }));
const ids = (images: { id: string }[]) => images.map((image) => image.id);

type Props = { key: string; width: number };
const setup = (initialProps: Props = { key: 'k', width: 180 + 58 * 4 }) =>
    renderHook(({ key, width }: Props) => useHeatmapImages(manifest, key, width, 180), { initialProps });

describe('useHeatmapImages', () => {
    it('shows as many images as fit and pages through the rest', () => {
        const { result } = setup();
        expect(result.current.columns).toBe(4);
        expect(result.current.imagePages).toBe(3);
        expect(ids(result.current.images)).toEqual(['i0', 'i1', 'i2', 'i3']);
        act(() => result.current.setImagePage(2));
        expect(ids(result.current.images)).toEqual(['i8', 'i9']);
        act(() => result.current.setImagePage(7));
        expect(result.current.currentImagePage).toBe(2);
    });

    it('goes back to the first page when the comparison or the column count changes', () => {
        const { result, rerender } = setup();
        act(() => result.current.setImagePage(1));
        expect(result.current.currentImagePage).toBe(1);
        rerender({ key: 'other', width: 180 + 58 * 4 });
        expect(result.current.currentImagePage).toBe(0);
        act(() => result.current.setImagePage(1));
        rerender({ key: 'other', width: 180 + 58 * 5 });
        expect(result.current.currentImagePage).toBe(0);
        expect(result.current.columns).toBe(5);
    });

    it('keeps one empty page for an empty manifest', () => {
        const { result } = renderHook(() => useHeatmapImages([], 'k', 500, 180));
        expect(result.current.imagePages).toBe(1);
        expect(result.current.images).toEqual([]);
    });
});
