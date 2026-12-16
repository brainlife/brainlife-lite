import type { SxProps, Theme } from '@mui/material';

/**
 * Look shared by the public publication path tree and the publication settings S3 browser.
 * Each value is the winning result of the old global `pub2-path-browser-*` rules.
 */
export const PATH_BROWSER_NARROW_VIEWPORT = '@media (max-width:768px)';

export const pathBrowserRootSx = {
    borderRadius: '10px',
    background: 'var(--mui-palette-background-paper)',
    overflow: 'hidden',
    containerType: 'inline-size',
} satisfies SxProps<Theme>;

export const pathBrowserToolbarSx = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 12px',
    background: 'var(--mui-palette-surfaceMuted)',
    [PATH_BROWSER_NARROW_VIEWPORT]: { flexDirection: 'column', alignItems: 'stretch' },
} satisfies SxProps<Theme>;

export const pathBrowserCrumbSx = {
    border: 'none',
    background: 'var(--mui-palette-background-paper)',
    color: 'var(--mui-palette-text-primary)',
    borderRadius: '8px',
    padding: '5px 10px',
    fontSize: '0.8rem',
    fontWeight: 600,
} satisfies SxProps<Theme>;

export const pathBrowserNavSx = {
    ...pathBrowserCrumbSx,
    minWidth: '52px',
    '&:disabled': { opacity: 0.4 },
} satisfies SxProps<Theme>;

export const pathBrowserCrumbsSx = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
} satisfies SxProps<Theme>;

export const pathBrowserSearchSx = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 12px',
    color: 'var(--mui-palette-text-secondary)',
} satisfies SxProps<Theme>;

export const pathBrowserSearchInputSx = {
    flex: 1,
    minWidth: 0,
    border: 'none',
    outline: 'none',
    background: 'transparent',
    fontSize: '0.88rem',
} satisfies SxProps<Theme>;

export const pathBrowserGridSx = {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) 120px',
    gap: '12px',
    padding: '10px 12px',
    alignItems: 'center',
} satisfies SxProps<Theme>;

export const pathBrowserNarrowGridSx = {
    [PATH_BROWSER_NARROW_VIEWPORT]: { gridTemplateColumns: '1fr' },
} satisfies SxProps<Theme>;

export const pathBrowserHeaderTextSx = {
    fontSize: '0.78rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--mui-palette-text-secondary)',
    background: 'var(--mui-palette-surfaceMuted)',
} satisfies SxProps<Theme>;

export const pathBrowserNameSx = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    minWidth: 0,
} satisfies SxProps<Theme>;

export const pathBrowserItemSx = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    minWidth: 0,
    background: 'transparent',
    border: 'none',
    color: 'var(--mui-palette-text-primary)',
    fontSize: '0.88rem',
    textAlign: 'left',
    cursor: 'pointer',
    '&:hover': { color: 'var(--mui-palette-primary-main)' },
} satisfies SxProps<Theme>;

export const pathBrowserFolderItemSx = { ...pathBrowserItemSx, fontWeight: 600 } satisfies SxProps<Theme>;

export const pathBrowserItemLabelSx = {
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
} satisfies SxProps<Theme>;

export const pathBrowserMetaSx = {
    color: 'var(--mui-palette-text-secondary)',
    fontSize: '0.83rem',
} satisfies SxProps<Theme>;

export const pathBrowserNoticeSx = {
    ...pathBrowserMetaSx,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '16px',
} satisfies SxProps<Theme>;
