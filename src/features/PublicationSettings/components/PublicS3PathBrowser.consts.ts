import {
    pathBrowserCrumbSx,
    pathBrowserCrumbsSx,
    pathBrowserFolderItemSx,
    pathBrowserGridSx,
    pathBrowserHeaderTextSx,
    pathBrowserItemLabelSx,
    pathBrowserItemSx,
    pathBrowserMetaSx,
    pathBrowserNameSx,
    pathBrowserNarrowGridSx,
    pathBrowserNavSx,
    pathBrowserNoticeSx,
    pathBrowserRootSx,
    pathBrowserSearchInputSx,
    pathBrowserSearchSx,
    pathBrowserToolbarSx,
} from '@/ui/pathBrowser.consts';
import type { SxProps, Theme } from '@mui/material';

/**
 * Look of the S3 path browser on the publication settings page. Values are the winners of the old global
 * `pub2-path-browser-*` rules plus the `.pubform2-page` overrides that removed the light borders there.
 */
export {
    pathBrowserCrumbSx as crumb,
    pathBrowserCrumbsSx as crumbs,
    pathBrowserFolderItemSx as folderItem,
    pathBrowserItemLabelSx as itemLabel,
    pathBrowserItemSx as item,
    pathBrowserMetaSx as meta,
    pathBrowserNameSx as name,
    pathBrowserNavSx as nav,
    pathBrowserNoticeSx as notice,
    pathBrowserSearchInputSx as searchInput,
};

const MUTED_TEXT = 'var(--mui-palette-text-secondary)';
const PAPER = 'var(--mui-palette-background-paper)';

export const root = {
    ...pathBrowserRootSx,
    border: 'none',
    color: 'var(--mui-palette-text-primary)',
} satisfies SxProps<Theme>;

export const toolbar = { ...pathBrowserToolbarSx, border: 'none', color: MUTED_TEXT } satisfies SxProps<Theme>;
export const search = { ...pathBrowserSearchSx, border: 'none' } satisfies SxProps<Theme>;

export const summary = {
    padding: '9px 12px',
    background: 'var(--mui-palette-surfaceMuted)',
} satisfies SxProps<Theme>;

export const summaryLabel = {
    display: 'block',
    marginBottom: '6px',
    color: MUTED_TEXT,
    fontSize: '0.72rem',
    fontWeight: 700,
    textTransform: 'uppercase',
} satisfies SxProps<Theme>;

export const summaryChips = {
    display: 'flex',
    flexWrap: 'wrap',
    alignContent: 'flex-start',
    gap: '6px',
    maxHeight: 'calc(8 * (1.2 * 0.76rem + 8px) + 7 * 6px)',
    overflowY: 'auto',
} satisfies SxProps<Theme>;

export const summaryChip = {
    display: 'inline-flex',
    alignItems: 'stretch',
    minWidth: 0,
    maxWidth: '100%',
    borderRadius: '6px',
    background: PAPER,
    color: MUTED_TEXT,
    overflow: 'hidden',
} satisfies SxProps<Theme>;

const summaryChipButton = {
    minWidth: 0,
    padding: '4px 7px',
    border: 'none',
    background: 'transparent',
    color: 'inherit',
    fontSize: '0.76rem',
    lineHeight: 1.2,
    cursor: 'pointer',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
} satisfies SxProps<Theme>;

export const summaryChipPath = {
    ...summaryChipButton,
    '&:hover': { background: 'var(--mui-palette-action-hover)', color: 'var(--mui-palette-primary-main)' },
} satisfies SxProps<Theme>;

export const summaryChipRemove = {
    ...summaryChipButton,
    display: 'inline-flex',
    alignItems: 'center',
    padding: '0 6px',
    color: MUTED_TEXT,
    '&:hover': {
        background: 'color-mix(in srgb, var(--mui-palette-error-main) 14%, transparent)',
        color: 'var(--mui-palette-error-main)',
    },
} satisfies SxProps<Theme>;

export const table = {
    '--path-browser-header-height': '40px',
    '--path-browser-row-height': '58px',
    maxHeight: 'calc(var(--path-browser-header-height) + 8 * var(--path-browser-row-height))',
    overflow: 'auto',
} satisfies SxProps<Theme>;

export const header = {
    ...pathBrowserGridSx,
    ...pathBrowserHeaderTextSx,
    position: 'sticky',
    top: 0,
    zIndex: 1,
    boxSizing: 'border-box',
    height: 'var(--path-browser-header-height)',
    ...pathBrowserNarrowGridSx,
} satisfies SxProps<Theme>;

export const row = {
    ...pathBrowserGridSx,
    boxSizing: 'border-box',
    height: 'var(--path-browser-row-height)',
    ...pathBrowserNarrowGridSx,
} satisfies SxProps<Theme>;
