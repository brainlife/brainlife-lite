import { act, renderHook } from '@testing-library/react';
import { useEffect } from 'react';
import { describe, expect, it } from 'vitest';
import { useTextPreviewSearch } from './useTextPreviewSearch';

const base = { content: 'cat dog Cat', previewKind: 'json' as const, showMarkdownRaw: false, hasSource: true };

describe('useTextPreviewSearch', () => {
    it('counts matches and wraps the active match in both directions', () => {
        const { result } = renderHook(() => useTextPreviewSearch(base));
        act(() => result.current.handleSearchQueryChange('cat'));
        expect(result.current.searchMatchCount).toBe(2);
        expect(result.current.canHighlightPre).toBe(true);
        act(() => result.current.handleNextMatch());
        expect(result.current.activeMatchIndex).toBe(1);
        act(() => result.current.handleNextMatch());
        expect(result.current.activeMatchIndex).toBe(0);
        act(() => result.current.handlePreviousMatch());
        expect(result.current.activeMatchIndex).toBe(1);
    });

    it('does nothing when there are no matches', () => {
        const { result } = renderHook(() => useTextPreviewSearch(base));
        act(() => result.current.handleSearchQueryChange('zzz'));
        act(() => result.current.handleNextMatch());
        expect(result.current.activeMatchIndex).toBe(0);
        expect(result.current.canHighlightPre).toBe(false);
    });

    it('clears the query when the preview has no source', () => {
        const { result, rerender } = renderHook((props) => useTextPreviewSearch(props), { initialProps: base });
        act(() => result.current.handleSearchQueryChange('cat'));
        rerender({ ...base, hasSource: false });
        expect(result.current.searchQuery).toBe('');
    });

    it('resets the active match to the first one when the query changes', () => {
        const { result } = renderHook(() => useTextPreviewSearch(base));
        act(() => result.current.handleSearchQueryChange('cat'));
        act(() => result.current.handleNextMatch());
        expect(result.current.activeMatchIndex).toBe(1);
        act(() => result.current.handleSearchQueryChange('Cat'));
        expect(result.current.activeMatchIndex).toBe(0);
    });

    it('never shows the old active match after the content changes', () => {
        const activeIndexes: number[] = [];
        const { result, rerender } = renderHook(
            (props) => {
                const search = useTextPreviewSearch(props);
                useEffect(() => {
                    activeIndexes.push(search.activeMatchIndex);
                });
                return search;
            },
            { initialProps: base }
        );
        act(() => result.current.handleSearchQueryChange('cat'));
        act(() => result.current.handleNextMatch());
        activeIndexes.length = 0;
        rerender({ ...base, content: 'cat' });
        expect(activeIndexes).toEqual([0]);
        expect(result.current.activeMatchIndex).toBe(0);
    });

    it('keeps the query when the source comes back', () => {
        const { result, rerender } = renderHook((props) => useTextPreviewSearch(props), {
            initialProps: { ...base, hasSource: false },
        });
        rerender(base);
        act(() => result.current.handleSearchQueryChange('cat'));
        rerender({ ...base, content: base.content });
        expect(result.current.searchQuery).toBe('cat');
    });
});
