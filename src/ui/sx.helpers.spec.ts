import { describe, expect, it } from 'vitest';
import { lineClampSx, sleekScrollbarSx, toSxArray } from './sx.helpers';

describe('lineClampSx', () => {
    it.each([1, 2, 3, 4])('clamps to %i lines', (lines) => {
        expect(lineClampSx(lines)).toEqual({
            WebkitLineClamp: String(lines),
            WebkitBoxOrient: 'vertical',
            display: '-webkit-box',
            overflow: 'hidden',
        });
    });
});

describe('sleekScrollbarSx', () => {
    it('sets a thin scrollbar on a transparent track', () => {
        expect(sleekScrollbarSx).toEqual({
            scrollbarWidth: 'thin',
            scrollbarColor: 'var(--mui-palette-divider) transparent',
            '&::-webkit-scrollbar': { width: '6px', height: '6px', backgroundColor: 'transparent' },
            '&::-webkit-scrollbar-track, &::-webkit-scrollbar-corner': { backgroundColor: 'transparent' },
            '&::-webkit-scrollbar-thumb': { borderRadius: '3px' },
            '&::-webkit-scrollbar-thumb:hover, &::-webkit-scrollbar-thumb:active': { cursor: 'pointer' },
        });
    });
});

describe('toSxArray', () => {
    it('gives an empty list when there is no sx', () => {
        expect(toSxArray(undefined)).toEqual([]);
    });

    it('wraps a single style object or function', () => {
        const styleFunction = () => ({ m: 1 });
        expect(toSxArray({ p: 1 })).toEqual([{ p: 1 }]);
        expect(toSxArray(styleFunction)).toEqual([styleFunction]);
    });

    it('returns a list as it is', () => {
        const list = [{ p: 1 }, false, { m: 2 }];
        expect(toSxArray(list)).toBe(list);
    });
});
