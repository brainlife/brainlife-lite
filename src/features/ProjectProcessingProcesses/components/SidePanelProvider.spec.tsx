import { fireEvent, render, screen } from '@testing-library/react';
import { useContext } from 'react';
import { describe, expect, it } from 'vitest';
import { SidePanelProvider, SidePanelValuesContext } from './SidePanelProvider';

const MAX_SIZE = window.innerWidth * (5 / 8);
const MIN_SIZE = window.innerWidth / 3;

function WidthProbe() {
    const values = useContext(SidePanelValuesContext);
    return <div data-testid="width">{values?.width}</div>;
}

const renderPanel = (open: boolean, size: number) => (
    <SidePanelProvider open={open} size={size}>
        <WidthProbe />
    </SidePanelProvider>
);

const shownWidth = () => Number(screen.getByTestId('width').textContent);

describe('SidePanelProvider', () => {
    it('opens to the size it is given and closes to zero', () => {
        const { rerender } = render(renderPanel(false, 0.8));
        expect(shownWidth()).toBe(0);

        rerender(renderPanel(true, 0.8));
        expect(shownWidth()).toBeCloseTo(MAX_SIZE * 0.8);

        rerender(renderPanel(false, 0.8));
        expect(shownWidth()).toBe(0);
    });

    it('never opens narrower than the minimum width', () => {
        render(renderPanel(true, 0));
        expect(shownWidth()).toBeCloseTo(MIN_SIZE);
    });

    it('never opens wider than the maximum width', () => {
        render(renderPanel(true, 1.5));
        expect(shownWidth()).toBeCloseTo(MAX_SIZE);
    });

    it('keeps a dragged width until open or size changes', () => {
        const { container, rerender } = render(renderPanel(true, 0.8));
        const grip = container.querySelector('svg')?.closest('div') as HTMLElement;

        fireEvent.mouseDown(grip, { clientX: 500 });
        fireEvent.mouseMove(document, { clientX: 520 });
        fireEvent.mouseUp(document);
        expect(shownWidth()).toBeCloseTo(MAX_SIZE * 0.8 - 20);

        rerender(renderPanel(true, 0.8));
        expect(shownWidth()).toBeCloseTo(MAX_SIZE * 0.8 - 20);

        rerender(renderPanel(true, 0.9));
        expect(shownWidth()).toBeCloseTo(MAX_SIZE * 0.9);
    });
});
