import { act, renderHook } from '@testing-library/react';
import { usePagedSearch } from './usePagedSearch';

const items = ['Alpha', 'Beta', 'Gamma', 'Alphabet', 'Delta'];
const setup = (list = items) => renderHook(() => usePagedSearch(list, (item) => item, 2));

describe('usePagedSearch', () => {
    it('pages the whole list when there is no search', () => {
        const { result } = setup();
        expect(result.current.matches).toHaveLength(5);
        expect(result.current.shown).toEqual(['Alpha', 'Beta']);
        expect(result.current.lastPage).toBe(2);
        act(() => result.current.setPage(2));
        expect(result.current.shown).toEqual(['Delta']);
    });

    it('matches case-insensitively and ignores surrounding spaces', () => {
        const { result } = setup();
        act(() => result.current.setSearch('  ALPHA '));
        expect(result.current.matches).toEqual(['Alpha', 'Alphabet']);
        expect(result.current.search).toBe('  ALPHA ');
    });

    it('returns to the first page on a new search', () => {
        const { result } = setup();
        act(() => result.current.setPage(2));
        act(() => result.current.setSearch('a'));
        expect(result.current.currentPage).toBe(0);
    });

    it('clamps the page to the last one and survives no matches', () => {
        const { result } = setup();
        act(() => result.current.setPage(9));
        expect(result.current.currentPage).toBe(2);
        act(() => result.current.setSearch('zzz'));
        expect(result.current.shown).toEqual([]);
        expect(result.current.lastPage).toBe(0);
        expect(result.current.currentPage).toBe(0);
    });
});
