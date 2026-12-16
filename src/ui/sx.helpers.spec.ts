import { describe, expect, it } from 'vitest';
import { lineClampSx, sleekScrollbarSx } from './sx.helpers';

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
