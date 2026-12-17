import type { SxProps, Theme } from '@mui/material';
import type { MediaDraftType } from './PublicationSettingsGroups.helpers';

/**
 * Look of the publication group editor. Values are the winners of the old global `pub2-*` rules and the
 * `.pubform2-page` overrides that applied on top of them.
 */

const narrowScreen = '@media (max-width:768px)';

export const groupEditorSx = { gap: '10px' } satisfies SxProps<Theme>;

export const groupEditorSectionSx = { background: 'transparent', borderRadius: '10px' } satisfies SxProps<Theme>;

export const affiliationListSx = {
    display: 'grid',
    gap: '8px',
    marginBottom: '10px',
} satisfies SxProps<Theme>;

export const affiliationRowSx = {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    gap: '8px',
    alignItems: 'center',
} satisfies SxProps<Theme>;

export const affiliationInputStyle = { minWidth: 0, textOverflow: 'ellipsis' } as const;

export const authorListSx = {
    minWidth: 0,
    maxWidth: '100%',
    overflow: 'hidden',
    marginBottom: '10px',
    borderRadius: '8px',
    padding: '12px 0',
    background: 'var(--mui-palette-surfaceMuted)',
} satisfies SxProps<Theme>;

const authorGridSx = {
    display: 'grid',
    gridTemplateColumns: '60px minmax(0, 1fr) minmax(0, 1fr) 36px',
    columnGap: '12px',
    alignItems: 'center',
} satisfies SxProps<Theme>;

export const authorListHeaderSx = {
    ...authorGridSx,
    padding: '8px',
    background: 'transparent',
    color: 'var(--mui-palette-text-secondary)',
    fontSize: '0.75rem',
    fontWeight: 600,
    [narrowScreen]: { display: 'none' },
} satisfies SxProps<Theme>;

export const authorRowSx = {
    ...authorGridSx,
    padding: '8px',
    [narrowScreen]: {
        gridTemplateColumns: 'minmax(0, 1fr) auto',
        rowGap: '8px',
    },
} satisfies SxProps<Theme>;

export const authorMoveButtonsSx = {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    [narrowScreen]: { gridColumn: 1, gridRow: 1 },
} satisfies SxProps<Theme>;

export const authorIconButtonSx = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxSizing: 'border-box',
    width: '28px',
    height: '28px',
    padding: 0,
    border: 'none',
    borderRadius: '8px',
    background: 'transparent',
    color: 'var(--mui-palette-text-primary)',
    cursor: 'pointer',
    '&:hover:not(:disabled), &:focus-visible:not(:disabled)': {
        background: 'var(--mui-palette-background-paper)',
    },
    '&:disabled': {
        opacity: 0.35,
        cursor: 'not-allowed',
    },
} satisfies SxProps<Theme>;

export const authorNameFieldSx = {
    minWidth: 0,
    [narrowScreen]: { gridColumn: '1 / -1', gridRow: 2 },
} satisfies SxProps<Theme>;

export const authorAffiliationButtonSx = {
    alignSelf: 'stretch',
    overflow: 'hidden',
    width: '100%',
    height: 'auto',
    minWidth: 0,
    minHeight: '32px',
    justifyContent: 'space-between',
    textTransform: 'none',
    fontWeight: 500,
    [narrowScreen]: { gridColumn: '1 / -1', gridRow: 3 },
} satisfies SxProps<Theme>;

export const authorAffiliationSummarySx = {
    display: 'block',
    flex: '1 1 auto',
    overflow: 'hidden',
    minWidth: 0,
    maxWidth: '100%',
    textAlign: 'left',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
} satisfies SxProps<Theme>;

export const authorRemoveSx = {
    justifySelf: 'center',
    [narrowScreen]: { gridColumn: 2, gridRow: 1, justifySelf: 'end' },
} satisfies SxProps<Theme>;

export const datasetPlaceholderSx = {
    padding: '14px 16px',
    borderRadius: '8px',
    background: 'var(--mui-palette-surfaceMuted)',
    color: 'var(--mui-palette-text-secondary)',
    fontSize: '0.75rem',
} satisfies SxProps<Theme>;

export const subjectTabsWrapSx = {
    minWidth: 0,
    borderRadius: '8px',
    overflow: 'hidden',
    background: 'var(--mui-palette-background-paper)',
} satisfies SxProps<Theme>;

export const subjectPaneHeaderSx = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 12px',
    '@media (max-width:620px)': {
        alignItems: 'stretch',
        flexDirection: 'column',
    },
} satisfies SxProps<Theme>;

export const subjectPathCountSx = {
    color: 'var(--mui-palette-text-secondary)',
    fontSize: '0.78rem',
} satisfies SxProps<Theme>;

export const subjectPaneBodySx = { padding: '12px' } satisfies SxProps<Theme>;

export const mediaHelpCardSx = {
    borderRadius: '10px',
    background: 'var(--mui-palette-surfaceMuted)',
    padding: '10px 12px',
    color: 'var(--mui-palette-text-secondary)',
    fontSize: '0.75rem',
    lineHeight: 1.45,
} satisfies SxProps<Theme>;

export const mediaHelpTitleSx = {
    fontWeight: 700,
    color: 'var(--mui-palette-text-primary)',
    marginBottom: '2px',
} satisfies SxProps<Theme>;

export const mediaHelpExampleSx = {
    marginTop: '6px',
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
    fontSize: '0.76rem',
    color: 'var(--mui-palette-text-primary)',
    background: 'var(--mui-palette-surfaceMuted)',
    borderRadius: '8px',
    padding: '6px 8px',
} satisfies SxProps<Theme>;

export const interactiveViewerOptionsSx = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '8px',
} satisfies SxProps<Theme>;

export const interactiveViewerOptionSx = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    minHeight: '58px',
    padding: '9px 10px',
    border: 'none',
    borderRadius: '8px',
    background: 'var(--mui-palette-background-paper)',
    color: 'var(--mui-palette-text-primary)',
    textAlign: 'left',
    transition: 'background-color 120ms ease',
    '&:hover, &:focus-visible': {
        background: 'var(--mui-palette-action-hover)',
    },
} satisfies SxProps<Theme>;

export const interactiveViewerAvatarSx = {
    width: '38px',
    height: '38px',
    flex: '0 0 38px',
    borderRadius: '6px',
    objectFit: 'cover',
} satisfies SxProps<Theme>;

export const interactiveViewerNameSx = { display: 'block' } satisfies SxProps<Theme>;

export const interactiveViewerDescriptionSx = {
    display: 'block',
    marginTop: '2px',
    color: 'var(--mui-palette-text-secondary)',
    fontSize: '0.76rem',
    lineHeight: 1.3,
} satisfies SxProps<Theme>;

export const MEDIA_TYPE_OPTIONS: Array<{ value: MediaDraftType; label: string; help: string; example: string }> = [
    {
        value: 'interactive',
        label: 'Interactive Viewer',
        help: 'Choose a project dataset, then select one of the web viewers supported by its datatype.',
        example: 'Examples: NiiVue for volumes or tracts, Neuroglancer for Zarr data.',
    },
    {
        value: 'viewer-link',
        label: 'External Link Viewer (iframe)',
        help: 'Embed an external hosted app URL (for example web Neuroglancer or NiiVue).',
        example: 'Example URL: https://my-viewer.org/session/abc123',
    },
    {
        value: 'image',
        label: 'Image (JPEG, PNG, etc)',
        help: 'Add a static image and optional caption to the image gallery.',
        example: 'Example URL: https://example.org/figures/figure-1.png',
    },
    {
        value: 'video',
        label: 'Video (MP4)',
        help: 'Add a movie to the built-in player.',
        example: 'Example URL: https://cdn.example.org/videos/demo.mp4',
    },
    {
        value: 'asset',
        label: 'Link / Asset (Preprint, GitHub, etc)',
        help: 'Add an external link shown in the assets/resources section.',
        example: 'Example URL: https://example.org/files/supplementary.pdf',
    },
];
