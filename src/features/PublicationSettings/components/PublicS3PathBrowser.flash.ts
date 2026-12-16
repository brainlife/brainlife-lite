import { keyframes } from '@mui/material/styles';
import type { SxProps, Theme } from '@mui/material';
import { row } from './PublicS3PathBrowser.consts';

const rowFlash = keyframes`
    0%,
    35% {
        background: color-mix(in srgb, var(--mui-palette-warning-main) 45%, transparent);
    }

    100% {
        background: transparent;
    }
`;

const rowFlashSx = {
    animation: `${rowFlash} 1.5s ease-out`,
    '@media (prefers-reduced-motion: reduce)': {
        animation: 'none',
        background: 'color-mix(in srgb, var(--mui-palette-warning-main) 35%, transparent)',
    },
} satisfies SxProps<Theme>;

export const flashingRowSx = { ...row, ...rowFlashSx } satisfies SxProps<Theme>;
