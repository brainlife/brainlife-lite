import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import InputDebounced from './InputDebounced';

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    vi.useRealTimers();
});

it('shows a new value from the parent and does not send it back', () => {
    const onDebouncedChange = vi.fn();
    const { rerender } = render(<InputDebounced label="Name" value="a" onDebouncedChange={onDebouncedChange} />);
    rerender(<InputDebounced label="Name" value="b" onDebouncedChange={onDebouncedChange} />);
    expect(screen.getByLabelText('Name')).toHaveValue('b');

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'bx' } });
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'b' } });
    act(() => {
        vi.advanceTimersByTime(500);
    });
    expect(onDebouncedChange).not.toHaveBeenCalled();
});

it('sends typed text after the wait', () => {
    const onDebouncedChange = vi.fn();
    render(<InputDebounced label="Name" value="a" onDebouncedChange={onDebouncedChange} />);
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'abc' } });
    expect(onDebouncedChange).not.toHaveBeenCalled();
    act(() => {
        vi.advanceTimersByTime(500);
    });
    expect(onDebouncedChange).toHaveBeenCalledWith('abc');
});
