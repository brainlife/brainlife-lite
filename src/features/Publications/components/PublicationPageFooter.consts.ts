import type { SxProps, Theme } from '@mui/material';

/**
 * Look of the project card, citation, topics and data source blocks at the bottom of the legacy publication page,
 * taken from the old global `PublicationPage.pub2.css` the same way as `PublicationPagePub2.consts`.
 */
const NARROW_VIEWPORT = '@media (max-width:768px)';
const DIVIDER = '1px solid var(--mui-palette-divider)';
const PAPER = 'var(--mui-palette-background-paper)';
const SURFACE_MUTED = 'var(--mui-palette-surfaceMuted)';
const TEXT_PRIMARY = 'var(--mui-palette-text-primary)';
const TEXT_SECONDARY = 'var(--mui-palette-text-secondary)';
const TEXT_DISABLED = 'var(--mui-palette-text-disabled)';
const PRIMARY = 'var(--mui-palette-primary-main)';
const SUCCESS = 'var(--mui-palette-success-main)';

export const projectSectionSx = {
    padding: '32px 0 20px',
    background: PAPER,
    borderTop: DIVIDER,
} satisfies SxProps<Theme>;

export const projectCardSx = {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    background: PAPER,
    border: DIVIDER,
    borderRadius: '10px',
    padding: '14px 18px',
    maxWidth: '520px',
    cursor: 'pointer',
    transition: 'box-shadow 0.15s, border-color 0.15s',
    '&:hover': { boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)', borderColor: TEXT_DISABLED },
} satisfies SxProps<Theme>;

export const projectAvatarSx = {
    width: '52px',
    height: '52px',
    borderRadius: '8px',
    objectFit: 'cover',
    flexShrink: 0,
    background: SURFACE_MUTED,
} satisfies SxProps<Theme>;

export const projectCardBodySx = { flex: 1, minWidth: 0 } satisfies SxProps<Theme>;

export const projectCardNameSx = { fontWeight: 600, fontSize: '1rem', color: TEXT_PRIMARY } satisfies SxProps<Theme>;

export const projectCardDescriptionSx = {
    marginTop: '2px',
    color: TEXT_SECONDARY,
    lineHeight: 1.4,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
} satisfies SxProps<Theme>;

export const projectCardChevronSx = { color: TEXT_DISABLED, flexShrink: 0 } satisfies SxProps<Theme>;

export const footerGridSx = {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: '32px',
    [NARROW_VIEWPORT]: { gridTemplateColumns: '1fr' },
} satisfies SxProps<Theme>;

export const citationLicenseRowSx = {
    gridColumn: '1 / -1',
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: '0',
    alignItems: 'start',
    [NARROW_VIEWPORT]: { gridTemplateColumns: '1fr' },
} satisfies SxProps<Theme>;

export const citationFooterSectionSx = { marginBottom: '32px', minWidth: 0 } satisfies SxProps<Theme>;

export const footerSectionTitleSx = {
    fontSize: '0.85rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    color: TEXT_SECONDARY,
    marginBottom: '10px',
    paddingBottom: '6px',
    borderBottom: DIVIDER,
} satisfies SxProps<Theme>;

export const apaCitationBlockSx = {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: '12px',
} satisfies SxProps<Theme>;

export const apaCitationTextSx = {
    fontSize: '0.9rem',
    color: TEXT_PRIMARY,
    lineHeight: 1.7,
    margin: '0',
    fontStyle: 'italic',
    wordBreak: 'break-word',
    overflowWrap: 'anywhere',
    flex: 1,
} satisfies SxProps<Theme>;

export const ontologyTopicsDescriptionSx = {
    margin: '0 0 10px',
    color: TEXT_SECONDARY,
    fontSize: '0.8rem',
} satisfies SxProps<Theme>;

export const ontologyTopicsGridSx = { display: 'flex', flexWrap: 'wrap', gap: '8px' } satisfies SxProps<Theme>;

const ONTOLOGY_PILL_BORDER = `color-mix(in srgb, ${SUCCESS} 45%, transparent)`;

export const ontologyTopicPillSx = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    maxWidth: '100%',
    padding: '4px 10px',
    overflow: 'hidden',
    border: `1px solid ${ONTOLOGY_PILL_BORDER}`,
    borderRadius: '20px',
    background: `color-mix(in srgb, ${SUCCESS} 12%, transparent)`,
    color: SUCCESS,
    fontSize: '0.8rem',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
} satisfies SxProps<Theme>;

export const ontologyTopicLinkSx = {
    ...ontologyTopicPillSx,
    '&:hover': {
        borderColor: SUCCESS,
        background: `color-mix(in srgb, ${SUCCESS} 22%, transparent)`,
        color: SUCCESS,
        textDecoration: 'none',
    },
} satisfies SxProps<Theme>;

export const ontologyTopicCategorySx = {
    flexShrink: 0,
    color: SUCCESS,
    fontSize: '0.63rem',
    fontWeight: 700,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
} satisfies SxProps<Theme>;

export const ontologyTopicLabelSx = {
    overflow: 'hidden',
    fontWeight: 600,
    textOverflow: 'ellipsis',
} satisfies SxProps<Theme>;

export const datasourceItemSx = {
    marginTop: '8px',
    fontSize: '0.88rem',
    color: TEXT_PRIMARY,
    lineHeight: 1.5,
} satisfies SxProps<Theme>;

export const datasourceLinkSx = {
    color: PRIMARY,
    textDecoration: 'none',
    '&:hover': { textDecoration: 'underline' },
} satisfies SxProps<Theme>;
