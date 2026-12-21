import { act, renderHook } from '@testing-library/react';
import { useEffect } from 'react';
import { describe, expect, it } from 'vitest';
import { useResettableState } from './useResettableState';

describe('useResettableState', () => {
    it('starts from the source and keeps local edits while the source stays the same', () => {
        const source = ['a'];
        const { result, rerender } = renderHook(({ value }) => useResettableState(value), {
            initialProps: { value: source },
        });
        expect(result.current[0]).toBe(source);

        act(() => result.current[1]((current) => [...current, 'moved']));
        rerender({ value: source });
        expect(result.current[0]).toEqual(['a', 'moved']);
    });

    it('replaces local edits with a new source on the same render it arrives', () => {
        const committed: string[][] = [];
        const { result, rerender } = renderHook(
            ({ value }) => {
                const state = useResettableState(value);
                useEffect(() => {
                    committed.push(state[0]);
                });
                return state;
            },
            { initialProps: { value: ['a'] } }
        );
        act(() => result.current[1](['edited']));

        const nextSource = ['b'];
        committed.length = 0;
        rerender({ value: nextSource });
        expect(committed).toEqual([nextSource]);
        expect(result.current[0]).toBe(nextSource);
    });
});
