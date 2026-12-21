import { act, renderHook } from '@testing-library/react';
import { useEffect } from 'react';
import { describe, expect, it } from 'vitest';
import useDatasetViewerFocus from './useDatasetViewerFocus';

describe('useDatasetViewerFocus', () => {
    it('toggles focus on a panel and back to the grid', () => {
        const { result } = renderHook(() => useDatasetViewerFocus(['a', 'b']));

        act(() => result.current.handlePanelFocusToggle('a'));
        expect(result.current.focusedDatasetId).toBe('a');

        act(() => result.current.handlePanelFocusToggle('b'));
        expect(result.current.focusedDatasetId).toBe('b');

        act(() => result.current.handlePanelFocusToggle('b'));
        expect(result.current.focusedDatasetId).toBeNull();
    });

    it('returns keyboard focus to the panel toggle that left focus mode', () => {
        const toggleA = document.createElement('button');
        const toggleB = document.createElement('button');
        document.body.append(toggleA, toggleB);
        const { result } = renderHook(() => useDatasetViewerFocus(['a', 'b']));
        act(() => {
            result.current.handlePanelFocusToggleRef('a', toggleA);
            result.current.handlePanelFocusToggleRef('b', toggleB);
        });

        act(() => result.current.handlePanelFocusToggle('a'));
        act(() => result.current.handlePanelFocusToggle('a'));
        expect(document.activeElement).toBe(toggleA);

        act(() => result.current.handlePanelFocusToggle('b'));
        act(() => {
            result.current.pendingFocusRestoreDatasetIdRef.current = 'a';
            result.current.setFocusedDatasetId(null);
        });
        expect(document.activeElement).toBe(toggleA);
        toggleA.remove();
        toggleB.remove();
    });

    it('clears focus when the focused dataset is deselected', () => {
        const { result, rerender } = renderHook(({ ids }) => useDatasetViewerFocus(ids), {
            initialProps: { ids: ['a', 'b'] },
        });
        act(() => result.current.handlePanelFocusToggle('b'));

        rerender({ ids: ['a'] });

        expect(result.current.focusedDatasetId).toBeNull();
    });

    it('never shows focus on a dataset that was just deselected', () => {
        const committedFocus: (string | null)[] = [];
        const { result, rerender } = renderHook(
            ({ ids }) => {
                const focus = useDatasetViewerFocus(ids);
                useEffect(() => {
                    committedFocus.push(focus.focusedDatasetId);
                });
                return focus;
            },
            { initialProps: { ids: ['a', 'b'] } }
        );
        act(() => result.current.handlePanelFocusToggle('b'));
        committedFocus.length = 0;
        rerender({ ids: ['a'] });
        expect(committedFocus).toEqual([null]);
    });

    it('keeps keyboard focus on the new panel toggle when focus moves straight from one panel to another', () => {
        const toggleA = document.createElement('button');
        const toggleB = document.createElement('button');
        document.body.append(toggleA, toggleB);
        const { result } = renderHook(() => useDatasetViewerFocus(['a', 'b']));
        act(() => {
            result.current.handlePanelFocusToggleRef('a', toggleA);
            result.current.handlePanelFocusToggleRef('b', toggleB);
        });
        act(() => result.current.handlePanelFocusToggle('a'));

        toggleB.focus();
        act(() => result.current.handlePanelFocusToggle('b'));

        expect(result.current.focusedDatasetId).toBe('b');
        expect(document.activeElement).toBe(toggleB);
        toggleA.remove();
        toggleB.remove();
    });
});
