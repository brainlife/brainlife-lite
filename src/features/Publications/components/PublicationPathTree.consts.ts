import {
    PATH_BROWSER_NARROW_VIEWPORT,
    pathBrowserCrumbsSx,
    pathBrowserItemLabelSx,
    pathBrowserMetaSx,
    pathBrowserCrumbSx,
    pathBrowserFolderItemSx,
    pathBrowserGridSx,
    pathBrowserHeaderTextSx,
    pathBrowserItemSx,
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
 * Look of the public publication path tree. The old global `pub2-*` rules loaded after each other, so each value
 * below is the one that won: later single-class rules replaced earlier ones, which is why some container and media
 * overrides from `PublicationPage.pub2.css` are not repeated here.
 */
export {
    pathBrowserCrumbsSx as crumbs,
    pathBrowserItemLabelSx as itemLabel,
    pathBrowserMetaSx as meta,
    pathBrowserNameSx as name,
    pathBrowserNoticeSx as notice,
};

const DIVIDER = '1px solid var(--mui-palette-divider)';
const WIDE_CONTAINER = '@container (max-width: 520px)';
const NARROW_CONTAINER = '@container (max-width: 280px)';
// MUI sx writes media rules before container rules, so the container rules below that the viewport rule used to beat
// only apply when the viewport is wide.
const WIDE_VIEWPORT = '@media not all and (max-width:768px)';
const SUBJECT_COLUMNS = 'minmax(0, 1fr) minmax(90px, 0.45fr) minmax(72px, max-content)';
const COMPACT_SUBJECT_COLUMNS = 'minmax(0, 1fr) auto';
const INHERIT_FONT = { fontFamily: 'inherit' };

const tinted = (palette: string) =>
    ({
        borderColor: `color-mix(in srgb, var(--mui-palette-${palette}-main) 45%, transparent)`,
        background: `color-mix(in srgb, var(--mui-palette-${palette}-main) 12%, transparent)`,
        color: `var(--mui-palette-${palette}-main)`,
    }) satisfies SxProps<Theme>;

export const COHORT_TONE_SX = {
    hcp: tinted('primary'),
    camcan: tinted('success'),
    ping: tinted('error'),
};

export const DATATYPE_TONE_SX = {
    anatomy: tinted('error'),
    diffusion: tinted('primary'),
    functional: tinted('success'),
    tractography: tinted('info'),
    surface: tinted('warning'),
    other: {
        borderColor: 'var(--mui-palette-divider)',
        background: 'var(--mui-palette-surfaceMuted)',
        color: 'var(--mui-palette-text-secondary)',
    },
};

export const emptyMessage = {
    padding: '14px 16px',
    borderRadius: '10px',
    border: '1px dashed var(--mui-palette-divider)',
    background: 'var(--mui-palette-background-paper)',
    color: 'var(--mui-palette-text-secondary)',
    fontSize: '0.9rem',
} satisfies SxProps<Theme>;

export const root = { ...pathBrowserRootSx, border: DIVIDER } satisfies SxProps<Theme>;
export const toolbar = { ...pathBrowserToolbarSx, borderBottom: DIVIDER } satisfies SxProps<Theme>;
export const crumb = { ...pathBrowserCrumbSx, ...INHERIT_FONT } satisfies SxProps<Theme>;
export const nav = { ...pathBrowserNavSx, ...INHERIT_FONT } satisfies SxProps<Theme>;
export const statusNav = { ...nav, flexShrink: 0 } satisfies SxProps<Theme>;
export const bulkNav = { ...nav, display: 'inline-flex', alignItems: 'center', gap: '6px' } satisfies SxProps<Theme>;
export const search = { ...pathBrowserSearchSx, borderBottom: DIVIDER } satisfies SxProps<Theme>;
export const searchInput = { ...pathBrowserSearchInputSx, ...INHERIT_FONT } satisfies SxProps<Theme>;
export const table = { maxHeight: '320px', overflow: 'auto' } satisfies SxProps<Theme>;
export const item = { ...pathBrowserItemSx, ...INHERIT_FONT } satisfies SxProps<Theme>;
export const folderItem = { ...pathBrowserFolderItemSx, ...INHERIT_FONT } satisfies SxProps<Theme>;

export const header = {
    ...pathBrowserGridSx,
    ...pathBrowserHeaderTextSx,
    borderBottom: DIVIDER,
    ...pathBrowserNarrowGridSx,
} satisfies SxProps<Theme>;

export const row = { ...pathBrowserGridSx, ...pathBrowserNarrowGridSx } satisfies SxProps<Theme>;
export const followingRow = { ...row, borderTop: DIVIDER } satisfies SxProps<Theme>;

export const download = {
    flexShrink: 0,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    border: 'none',
    background: 'transparent',
    color: 'var(--mui-palette-primary-main)',
    cursor: 'pointer',
    textDecoration: 'none',
    width: '24px',
    height: '24px',
    fontSize: '0.78rem',
    borderRadius: '6px',
    '&:focus-visible': { outline: '2px solid var(--mui-palette-primary-main)', outlineOffset: '2px' },
    '&:hover': { background: 'var(--mui-palette-surfaceMuted)' },
    '&:disabled': { color: 'var(--mui-palette-text-disabled)', cursor: 'wait' },
} satisfies SxProps<Theme>;

export const actions = { display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 } satisfies SxProps<Theme>;
export const bulkActions = { ...actions, padding: '10px 12px 0', flexWrap: 'wrap' } satisfies SxProps<Theme>;

export const status = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    padding: '10px 12px',
    color: 'var(--mui-palette-text-secondary)',
    fontSize: '0.8rem',
    overflowWrap: 'anywhere',
} satisfies SxProps<Theme>;

export const warning = {
    padding: '8px 12px',
    borderTop: DIVIDER,
    background: 'color-mix(in srgb, var(--mui-palette-warning-main) 12%, transparent)',
    color: 'var(--mui-palette-warning-main)',
    fontSize: '0.78rem',
} satisfies SxProps<Theme>;

export const subjectHeading = {
    color: 'var(--mui-palette-text-secondary)',
    fontSize: '0.82rem',
    fontWeight: 700,
    [NARROW_CONTAINER]: { fontSize: '0.75rem', overflowWrap: 'anywhere' },
} satisfies SxProps<Theme>;

export const subjectHeader = {
    ...pathBrowserGridSx,
    ...pathBrowserHeaderTextSx,
    borderBottom: DIVIDER,
    gridTemplateColumns: SUBJECT_COLUMNS,
    gap: '16px',
    [WIDE_CONTAINER]: { display: 'none' },
    [PATH_BROWSER_NARROW_VIEWPORT]: { display: 'none' },
} satisfies SxProps<Theme>;

export const subjectRow = {
    ...pathBrowserGridSx,
    gridTemplateColumns: SUBJECT_COLUMNS,
    gap: '16px',
    [WIDE_CONTAINER]: { gridTemplateColumns: COMPACT_SUBJECT_COLUMNS, gap: '8px 12px' },
    [NARROW_CONTAINER]: { padding: '8px', [WIDE_VIEWPORT]: { gridTemplateColumns: 'minmax(0, 1fr)' } },
    [PATH_BROWSER_NARROW_VIEWPORT]: { gridTemplateColumns: COMPACT_SUBJECT_COLUMNS, gap: '8px 12px' },
} satisfies SxProps<Theme>;

export const subjectChildRow = {
    ...subjectRow,
    background: 'var(--mui-palette-background-paper)',
    borderTop: DIVIDER,
} satisfies SxProps<Theme>;

export const subjectChildNotice = {
    ...pathBrowserNoticeSx,
    background: 'var(--mui-palette-background-paper)',
} satisfies SxProps<Theme>;

export const followingSubjectGroup = { borderTop: DIVIDER } satisfies SxProps<Theme>;

export const subjectName = {
    ...pathBrowserNameSx,
    [WIDE_CONTAINER]: { gridColumn: '1 / -1' },
    [NARROW_CONTAINER]: { [WIDE_VIEWPORT]: { gridColumn: 1 } },
    [PATH_BROWSER_NARROW_VIEWPORT]: { gridColumn: '1 / -1' },
} satisfies SxProps<Theme>;

export const subjectFolderItem = { ...folderItem, width: '100%' } satisfies SxProps<Theme>;

export const subjectCount = {
    color: 'var(--mui-palette-text-secondary)',
    fontSize: '0.76rem',
    fontWeight: 500,
    textAlign: 'right',
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
    [NARROW_CONTAINER]: { gridColumn: 1, fontSize: '0.7rem', textAlign: 'left' },
} satisfies SxProps<Theme>;

export const datatypeCell = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: '6px',
    minWidth: 0,
    color: 'var(--mui-palette-text-secondary)',
    fontSize: '0.78rem',
    [NARROW_CONTAINER]: { gridColumn: 1 },
} satisfies SxProps<Theme>;

export const datatypeList = { ...datatypeCell, flexWrap: 'wrap' } satisfies SxProps<Theme>;

export const datatype = {
    display: 'inline-flex',
    maxWidth: '100%',
    padding: '2px 6px',
    border: DIVIDER,
    borderRadius: '4px',
    background: 'var(--mui-palette-surfaceMuted)',
    color: 'var(--mui-palette-text-secondary)',
    fontSize: '0.7rem',
    lineHeight: 1.35,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
} satisfies SxProps<Theme>;

export const datatypeEmpty = {
    color: 'var(--mui-palette-text-disabled)',
    fontSize: '0.74rem',
    fontStyle: 'italic',
} satisfies SxProps<Theme>;

export const cohortSelector = {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '6px',
    padding: '9px 12px',
    borderBottom: DIVIDER,
    background: 'var(--mui-palette-background-paper)',
} satisfies SxProps<Theme>;

export const cohortSelectorLabel = {
    marginRight: '4px',
    color: 'var(--mui-palette-text-secondary)',
    fontSize: '0.7rem',
    fontWeight: 700,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
} satisfies SxProps<Theme>;

const cohortPill = {
    display: 'inline-flex',
    alignItems: 'center',
    border: DIVIDER,
    borderRadius: '12px',
    background: 'var(--mui-palette-background-paper)',
    color: 'var(--mui-palette-text-secondary)',
    fontSize: '0.7rem',
    fontWeight: 700,
    lineHeight: 1.35,
    whiteSpace: 'nowrap',
} satisfies SxProps<Theme>;

export const cohortChip = {
    ...cohortPill,
    ...INHERIT_FONT,
    padding: '3px 9px',
    cursor: 'pointer',
    opacity: 0.5,
    '&:hover': { opacity: 1 },
    '&:focus-visible': { outline: '2px solid var(--mui-palette-primary-main)', outlineOffset: '2px', opacity: 1 },
} satisfies SxProps<Theme>;

export const activeCohortChip = { ...cohortChip, opacity: 1 } satisfies SxProps<Theme>;

export const cohortBadge = {
    ...cohortPill,
    flex: '0 0 auto',
    padding: '1px 6px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
} satisfies SxProps<Theme>;
