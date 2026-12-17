import { act, render, screen } from '@testing-library/react';
import { useElementWidth } from './useElementWidth';

let notify: (width: number) => void;
const disconnect = vi.fn();
const observe = vi.fn();

class FakeResizeObserver {
    constructor(callback: (entries: { contentRect: { width: number } }[]) => void) {
        notify = (width) => callback([{ contentRect: { width } }]);
    }
    observe = observe;
    disconnect = disconnect;
}

function Probe() {
    const { ref, width } = useElementWidth<HTMLDivElement>();
    return <div ref={ref}>{`width:${width}`}</div>;
}

beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
});
afterEach(() => vi.unstubAllGlobals());

describe('useElementWidth', () => {
    it('starts at zero, observes the element and follows its width', () => {
        render(<Probe />);
        expect(screen.getByText('width:0')).toBeTruthy();
        expect(observe).toHaveBeenCalledWith(screen.getByText('width:0'));
        act(() => notify(321));
        expect(screen.getByText('width:321')).toBeTruthy();
    });

    it('stops observing on unmount', () => {
        const { unmount } = render(<Probe />);
        unmount();
        expect(disconnect).toHaveBeenCalledTimes(1);
    });
});
