import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import DebouncedFreeSoloFilter from './DebouncedFreeSoloFilter';

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    vi.useRealTimers();
});

it('shows a new value from the parent and does not send it back', () => {
    const onCommit = vi.fn();
    const { rerender } = render(
        <DebouncedFreeSoloFilter label="Subject" options={[]} value="01" onCommit={onCommit} />
    );
    rerender(<DebouncedFreeSoloFilter label="Subject" options={[]} value="02" onCommit={onCommit} />);
    expect(screen.getByLabelText('Subject')).toHaveValue('02');
    act(() => {
        vi.advanceTimersByTime(400);
    });
    expect(onCommit).not.toHaveBeenCalled();
});

it('clears the text when the parent clears the value', () => {
    const onCommit = vi.fn();
    const { rerender } = render(
        <DebouncedFreeSoloFilter label="Subject" options={[]} value="01" onCommit={onCommit} />
    );
    rerender(<DebouncedFreeSoloFilter label="Subject" options={[]} onCommit={onCommit} />);
    expect(screen.getByLabelText('Subject')).toHaveValue('');
    act(() => {
        vi.advanceTimersByTime(400);
    });
    expect(onCommit).not.toHaveBeenCalled();
});
