import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { S3Item } from '../s3.helpers';
import useS3PreviewNavigation from './useS3PreviewNavigation';

const files: S3Item[] = ['a', 'b', 'c'].map((name) => ({ name, path: name, type: 'file', selected: false }));

function setup(overrides: Partial<Parameters<typeof useS3PreviewNavigation>[0]> = {}) {
    const onClose = vi.fn();
    const hook = renderHook((props) => useS3PreviewNavigation(props), {
        initialProps: { isOpen: true, files, initialFileIndex: 1, onClose, ...overrides },
    });
    return { ...hook, onClose };
}
const press = (key: string) => act(() => void window.dispatchEvent(new KeyboardEvent('keydown', { key })));

it('opens on the initial file', () => {
    expect(setup().result.current.currentFileIndex).toBe(1);
});

it('moves to the next and previous file, wrapping, and shows loading again', () => {
    const { result } = setup({ initialFileIndex: 2 });
    act(() => result.current.setIframeLoading(false));
    act(() => result.current.setIframeError('bad'));

    act(() => result.current.handleNextFile());
    expect(result.current.currentFileIndex).toBe(0);
    expect(result.current.iframeLoading).toBe(true);
    expect(result.current.iframeError).toBeNull();

    act(() => result.current.handlePreviousFile());
    expect(result.current.currentFileIndex).toBe(2);
});

it('jumps to a thumbnail and clears the error', () => {
    const { result } = setup();
    act(() => result.current.setIframeError('bad'));
    act(() => result.current.handleThumbnailSelect(0));
    expect(result.current.currentFileIndex).toBe(0);
    expect(result.current.iframeError).toBeNull();
});

it('responds to the arrow keys and Escape', () => {
    const { result, onClose } = setup();
    press('ArrowRight');
    expect(result.current.currentFileIndex).toBe(2);
    press('ArrowLeft');
    press('ArrowLeft');
    expect(result.current.currentFileIndex).toBe(0);
    press('Escape');
    expect(onClose).toHaveBeenCalledTimes(1);
    press('a');
    expect(onClose).toHaveBeenCalledTimes(1);
});

it('ignores keys while closed', () => {
    const { result, onClose } = setup({ isOpen: false });
    press('ArrowRight');
    press('Escape');
    expect(result.current.currentFileIndex).toBe(1);
    expect(onClose).not.toHaveBeenCalled();
});

it('goes back to the initial file when reopened', () => {
    const { result, rerender, onClose } = setup({ isOpen: false });
    rerender({ isOpen: true, files, initialFileIndex: 1, onClose });
    act(() => result.current.handleNextFile());
    expect(result.current.currentFileIndex).toBe(2);
    rerender({ isOpen: true, files: [...files], initialFileIndex: 0, onClose });
    expect(result.current.currentFileIndex).toBe(0);
});

it('shows loading again and clears the error after previous, next, a thumbnail click, a reopen or new files', () => {
    const { result, rerender, onClose } = setup();
    const markLoadedWithError = () => {
        act(() => result.current.setIframeLoading(false));
        act(() => result.current.setIframeError('bad'));
    };
    // rerender wraps itself in act, so each step commits on its own
    const actions = [
        () => act(() => result.current.handlePreviousFile()),
        () => act(() => result.current.handleNextFile()),
        () => act(() => result.current.handleThumbnailSelect(0)),
        () => {
            rerender({ isOpen: false, files, initialFileIndex: 1, onClose });
            rerender({ isOpen: true, files, initialFileIndex: 1, onClose });
        },
        () => rerender({ isOpen: true, files: [...files], initialFileIndex: 1, onClose }),
    ];
    for (const action of actions) {
        markLoadedWithError();
        action();
        expect(result.current.iframeLoading).toBe(true);
        expect(result.current.iframeError).toBeNull();
    }
});

it('moves to a new initial file while the preview stays open', () => {
    const { result, rerender, onClose } = setup();
    rerender({ isOpen: true, files, initialFileIndex: 2, onClose });
    expect(result.current.currentFileIndex).toBe(2);
});
