import { act, fireEvent, renderHook } from '@testing-library/react';
import useResizableSplit from './useResizableSplit';

function setup() {
    const { result } = renderHook(() => useResizableSplit(60));
    const container = document.createElement('div');
    container.getBoundingClientRect = () => ({ left: 100, width: 1000 }) as DOMRect;
    (result.current.containerRef as { current: HTMLDivElement | null }).current = container;
    return result;
}

describe('useResizableSplit', () => {
    it('starts at the initial width and is not dragging', () => {
        const result = setup();
        expect(result.current.firstPanePct).toBe(60);
        expect(result.current.isDragging.current).toBe(false);
    });

    it('moves the divider while dragging and stops on mouse up', () => {
        const result = setup();
        act(() => result.current.handleDividerMouseDown({ clientX: 700, preventDefault: vi.fn() } as never));
        expect(result.current.isDragging.current).toBe(true);
        fireEvent.mouseMove(window, { clientX: 600 });
        expect(result.current.firstPanePct).toBe(50);
        fireEvent.mouseUp(window);
        fireEvent.mouseMove(window, { clientX: 300 });
        expect(result.current.firstPanePct).toBe(50);
    });

    it('keeps the first pane between 20 and 80 percent', () => {
        const result = setup();
        act(() => result.current.handleDividerMouseDown({ clientX: 700, preventDefault: vi.fn() } as never));
        fireEvent.mouseMove(window, { clientX: 1090 });
        expect(result.current.firstPanePct).toBe(80);
        fireEvent.mouseMove(window, { clientX: 0 });
        expect(result.current.firstPanePct).toBe(20);
    });

    it('prevents the default mouse down behavior', () => {
        const result = setup();
        const preventDefault = vi.fn();
        act(() => result.current.handleDividerMouseDown({ clientX: 700, preventDefault } as never));
        expect(preventDefault).toHaveBeenCalled();
    });

    it('removes its window listeners on unmount', () => {
        const removeSpy = vi.spyOn(window, 'removeEventListener');
        const { unmount } = renderHook(() => useResizableSplit(60));
        try {
            unmount();
            expect(removeSpy).toHaveBeenCalledWith('mousemove', expect.any(Function));
            expect(removeSpy).toHaveBeenCalledWith('mouseup', expect.any(Function));
        } finally {
            removeSpy.mockRestore();
        }
    });

    it('ignores mouse moves when no drag started', () => {
        const result = setup();
        fireEvent.mouseMove(window, { clientX: 300 });
        expect(result.current.firstPanePct).toBe(60);
    });

    it('resets to a new starting width', () => {
        const { result, rerender } = renderHook(({ initialPct }) => useResizableSplit(initialPct), {
            initialProps: { initialPct: 60 },
        });
        rerender({ initialPct: 30 });
        expect(result.current.firstPanePct).toBe(30);
    });
});
