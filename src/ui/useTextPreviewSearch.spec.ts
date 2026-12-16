import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useTextPreviewSearch } from './useTextPreviewSearch';

const base = { content: 'cat dog Cat', previewKind: 'json' as const, showMarkdownRaw: false, hasSource: true };

describe('useTextPreviewSearch', () => {
    it('counts matches and wraps the active match in both directions', () => {
        const { result } = renderHook(() => useTextPreviewSearch(base));
        act(() => result.current.setSearchQuery('cat'));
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
        act(() => result.current.setSearchQuery('zzz'));
        act(() => result.current.handleNextMatch());
        expect(result.current.activeMatchIndex).toBe(0);
        expect(result.current.canHighlightPre).toBe(false);
    });

    it('clears the query when the preview has no source', () => {
        const { result, rerender } = renderHook((props) => useTextPreviewSearch(props), { initialProps: base });
        act(() => result.current.setSearchQuery('cat'));
        rerender({ ...base, hasSource: false });
        expect(result.current.searchQuery).toBe('');
    });

    it('resets the active match to the first one when the query changes', () => {
        const { result } = renderHook(() => useTextPreviewSearch(base));
        act(() => result.current.setSearchQuery('cat'));
        act(() => result.current.handleNextMatch());
        expect(result.current.activeMatchIndex).toBe(1);
        act(() => result.current.setSearchQuery('Cat'));
        expect(result.current.activeMatchIndex).toBe(0);
    });
});
