import type { SxProps, Theme } from '@mui/material/styles';

type SxArray = Extract<SxProps<Theme>, readonly unknown[]>;

// Array.isArray alone narrows a readonly array to any[]
const isSxArray = (sx: SxProps<Theme>): sx is SxArray => Array.isArray(sx);

/** The `sx` a component was given as a list, to spread after the component's own styles. */
export const toSxArray = (sx: SxProps<Theme> | undefined): SxArray => {
    if (!sx) return [];
    return isSxArray(sx) ? sx : [sx];
};

export const lineClampSx = (lines: number) =>
    ({
        WebkitLineClamp: String(lines),
        WebkitBoxOrient: 'vertical',
        display: '-webkit-box',
        overflow: 'hidden',
    }) as const satisfies SxProps<Theme>;

// The ::-webkit-scrollbar rules are for Safari before 18.2; newer browsers read scrollbar-width and scrollbar-color.
export const sleekScrollbarSx = {
    scrollbarWidth: 'thin',
    scrollbarColor: 'var(--mui-palette-divider) transparent',
    '&::-webkit-scrollbar': { width: '6px', height: '6px', backgroundColor: 'transparent' },
    '&::-webkit-scrollbar-track, &::-webkit-scrollbar-corner': { backgroundColor: 'transparent' },
    '&::-webkit-scrollbar-thumb': { borderRadius: '3px' },
    '&::-webkit-scrollbar-thumb:hover, &::-webkit-scrollbar-thumb:active': { cursor: 'pointer' },
} as const satisfies SxProps<Theme>;
