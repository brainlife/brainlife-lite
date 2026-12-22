import type { SxProps, Theme } from '@mui/material';
import { heroSx } from '@/features/PublicationPage/components/PublicationPageHero.consts';

/**
 * Look of the legacy publication page, everything the old global `PublicationPage.pub2.css` styled that
 * `PublicationPageHero.consts` does not already hold. Each value is what the browser rendered after that stylesheet's
 * cascade, so rules that never applied (for example, the dead `.fundings-list` block) are not repeated.
 */
const NARROW_VIEWPORT = '@media (max-width:768px)';
const DIVIDER = '1px solid var(--mui-palette-divider)';
const PAPER = 'var(--mui-palette-background-paper)';
const SURFACE_MUTED = 'var(--mui-palette-surfaceMuted)';
const TEXT_PRIMARY = 'var(--mui-palette-text-primary)';
const TEXT_SECONDARY = 'var(--mui-palette-text-secondary)';
const TEXT_DISABLED = 'var(--mui-palette-text-disabled)';
const PRIMARY = 'var(--mui-palette-primary-main)';

export const heroCoverSx = {
    ...heroSx,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
} satisfies SxProps<Theme>;

export const removedAlertSx = {
    background: SURFACE_MUTED,
    color: TEXT_SECONDARY,
    borderBottom: DIVIDER,
    textAlign: 'center',
    fontSize: '0.88rem',
    padding: '10px 16px',
} satisfies SxProps<Theme>;

export const orgTabSx = {
    padding: '14px 24px',
    color: 'rgba(255, 255, 255, 0.6)',
    cursor: 'pointer',
    fontSize: '0.88rem',
    fontWeight: 500,
    whiteSpace: 'nowrap',
    borderBottom: '3px solid transparent',
    transition: 'color 0.15s, border-color 0.15s, background 0.15s',
    letterSpacing: '0.02em',
    background: 'transparent',
    '&:hover': { color: 'rgba(255, 255, 255, 0.9)', background: 'rgba(255, 255, 255, 0.06)' },
    [NARROW_VIEWPORT]: { padding: '12px 16px', fontSize: '0.82rem' },
} satisfies SxProps<Theme>;

// The old `.org-tab.active` rule came after `.org-tab:hover` with equal weight, so an active tab ignores hover.
export const orgTabActiveSx = {
    color: '#fff',
    borderBottomColor: '#4fc3f7',
    background: 'rgba(255, 255, 255, 0.09)',
    fontWeight: 600,
    '&:hover': { color: '#fff', background: 'rgba(255, 255, 255, 0.09)' },
} satisfies SxProps<Theme>;

export const sectionTitleSx = {
    fontSize: '1rem',
    fontWeight: 700,
    color: TEXT_PRIMARY,
    margin: '0',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
} satisfies SxProps<Theme>;

export const sectionSubtitleSx = { color: TEXT_SECONDARY, fontSize: '0.8rem' } satisfies SxProps<Theme>;

export const descriptionTextSx = {
    color: TEXT_PRIMARY,
    lineHeight: 1.7,
    fontSize: '0.97rem',
    margin: '0 0 10px',
} satisfies SxProps<Theme>;

export const readmeBlockSx = {
    color: TEXT_PRIMARY,
    fontSize: '0.95rem',
    lineHeight: 1.7,
    overflow: 'hidden',
    maxHeight: '200px',
    position: 'relative',
    transition: 'max-height 0.3s ease',
} satisfies SxProps<Theme>;

export const readmeBlockExpandedSx = { maxHeight: '5000px' } satisfies SxProps<Theme>;

export const readmeFadeSx = {
    position: 'absolute',
    bottom: '0',
    left: '0',
    right: '0',
    height: '60px',
    background: `linear-gradient(transparent, ${PAPER})`,
    pointerEvents: 'none',
    transition: 'opacity 0.3s',
    opacity: 1,
} satisfies SxProps<Theme>;

export const readmeFadeExpandedSx = { opacity: 0 } satisfies SxProps<Theme>;

export const readMoreToggleSx = { textAlign: 'center', marginTop: '8px' } satisfies SxProps<Theme>;

export const readMoreButtonSx = {
    cursor: 'pointer',
    color: PRIMARY,
    fontSize: '0.88rem',
    fontWeight: 600,
    userSelect: 'none',
} satisfies SxProps<Theme>;

export const authorsInlineSx = { lineHeight: 1.8, marginBottom: '12px' } satisfies SxProps<Theme>;

export const authorSeparatorSx = { color: TEXT_SECONDARY } satisfies SxProps<Theme>;

export const authorNameSx = {
    fontWeight: 600,
    fontSize: '0.92rem',
    color: TEXT_PRIMARY,
    display: 'inline',
} satisfies SxProps<Theme>;

export const authorAffiliationSx = {
    fontSize: '0.65em',
    color: TEXT_SECONDARY,
    marginLeft: '1px',
    letterSpacing: '0.02em',
} satisfies SxProps<Theme>;

export const affiliationsKeySx = {
    margin: '10px 0 0',
    paddingLeft: '20px',
    fontSize: '0.82rem',
    color: TEXT_SECONDARY,
    lineHeight: 1.6,
    listStyle: 'decimal',
} satisfies SxProps<Theme>;

export const contributorsRowSx = {
    borderTop: DIVIDER,
    paddingTop: '10px',
    fontSize: '0.85rem',
    color: TEXT_SECONDARY,
} satisfies SxProps<Theme>;

export const contributorsLabelSx = { fontWeight: 600, marginRight: '6px' } satisfies SxProps<Theme>;

export const contributorSeparatorSx = { color: TEXT_DISABLED, margin: '0 2px' } satisfies SxProps<Theme>;

export const resourcesListSx = {
    listStyle: 'none',
    padding: '0',
    margin: '0',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
} satisfies SxProps<Theme>;

export const resourceLinkSx = {
    display: 'inline-flex',
    alignItems: 'center',
    color: PRIMARY,
    fontSize: '0.93rem',
    textDecoration: 'none',
    '&:hover': { color: PRIMARY, textDecoration: 'underline' },
} satisfies SxProps<Theme>;

export const subjectSelectorSx = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginBottom: '14px',
} satisfies SxProps<Theme>;

export const subjectButtonSx = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '8px 14px',
    borderRadius: '999px',
    border: DIVIDER,
    background: PAPER,
    color: TEXT_PRIMARY,
    fontSize: '0.82rem',
    fontWeight: 600,
} satisfies SxProps<Theme>;

export const selectedPillSx = {
    background: PRIMARY,
    borderColor: PRIMARY,
    color: 'var(--mui-palette-primary-contrastText)',
} satisfies SxProps<Theme>;

export const usageNotesSectionSx = {
    marginTop: '14px',
    borderTop: DIVIDER,
    paddingTop: '14px',
} satisfies SxProps<Theme>;

export const usageNotesToggleSx = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    border: 'none',
    background: 'transparent',
    padding: '0',
    color: PRIMARY,
    fontWeight: 700,
    fontSize: '0.86rem',
} satisfies SxProps<Theme>;

export const usageNotesBodySx = {
    marginTop: '10px',
    borderRadius: '10px',
    background: PAPER,
    border: DIVIDER,
    padding: '12px 14px',
} satisfies SxProps<Theme>;

export const usageNotesPreSx = {
    margin: '0',
    whiteSpace: 'pre-wrap',
    color: TEXT_PRIMARY,
    fontSize: '0.88rem',
    lineHeight: 1.6,
    fontFamily: "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace",
} satisfies SxProps<Theme>;

export const videoPlaylistPaneSx = {
    overflow: 'hidden',
    border: '1px solid #dde3ec',
    borderRadius: '8px',
    background: '#090d12',
} satisfies SxProps<Theme>;

export const videoPlaylistPlayerSx = {
    display: 'block',
    width: '100%',
    maxHeight: '620px',
    aspectRatio: '16 / 9',
    background: '#000',
} satisfies SxProps<Theme>;

export const videoPlaylistControlsSx = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    padding: '12px',
    borderTop: '1px solid #283341',
    background: '#111821',
} satisfies SxProps<Theme>;

const videoPlaylistSelectedSx = { borderColor: '#60a5fa', background: '#1d4f91', color: '#fff' };

export const videoPlaylistButtonSx = {
    padding: '7px 12px',
    border: '1px solid #435267',
    borderRadius: '5px',
    background: '#1b2532',
    color: '#d9e3ef',
    fontSize: '0.8rem',
    cursor: 'pointer',
    '&:hover': videoPlaylistSelectedSx,
} satisfies SxProps<Theme>;

export const videoPlaylistButtonActiveSx = videoPlaylistSelectedSx satisfies SxProps<Theme>;

export const videoPlaylistErrorSx = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '14px',
    minHeight: '280px',
    padding: '24px',
    color: '#e2e8f0',
    textAlign: 'center',
} satisfies SxProps<Theme>;

export const vizTabStripSx = subjectSelectorSx;

export const vizTabButtonSx = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 12px',
    borderRadius: '999px',
    border: DIVIDER,
    background: PAPER,
    color: TEXT_PRIMARY,
    fontSize: '0.82rem',
    fontWeight: 600,
} satisfies SxProps<Theme>;

export const vizGridSx = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '16px',
} satisfies SxProps<Theme>;

export const vizCardSx = {
    background: PAPER,
    border: DIVIDER,
    borderRadius: '12px',
    overflow: 'hidden',
} satisfies SxProps<Theme>;

export const vizImageSx = {
    display: 'block',
    width: '100%',
    height: '220px',
    objectFit: 'cover',
    background: SURFACE_MUTED,
} satisfies SxProps<Theme>;

export const vizCaptionSx = {
    margin: '0',
    padding: '10px 12px 12px',
    color: TEXT_SECONDARY,
    fontSize: '0.84rem',
    lineHeight: 1.5,
} satisfies SxProps<Theme>;

export const viewerLinkPaneSx = {
    border: DIVIDER,
    borderRadius: '12px',
    overflow: 'hidden',
    background: PAPER,
} satisfies SxProps<Theme>;

export const viewerLinkPaneHiddenSx = { display: 'none' } satisfies SxProps<Theme>;

export const viewerLinkIframeSx = {
    width: '100%',
    minHeight: '520px',
    border: 'none',
    background: PAPER,
    [NARROW_VIEWPORT]: { minHeight: '360px' },
} satisfies SxProps<Theme>;

export const viewerLinkBarSx = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    padding: '12px 14px',
    borderTop: DIVIDER,
} satisfies SxProps<Theme>;

export const viewerLinkTitleSx = { color: TEXT_PRIMARY, fontWeight: 700, fontSize: '0.88rem' } satisfies SxProps<Theme>;

export const viewerLinkOpenSx = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    color: PRIMARY,
    fontSize: '0.84rem',
    fontWeight: 600,
    textDecoration: 'none',
} satisfies SxProps<Theme>;

export const ivizGallerySx = { display: 'flex', flexDirection: 'column', gap: '24px' } satisfies SxProps<Theme>;

export const ivizCardSx = {
    border: DIVIDER,
    borderRadius: '8px',
    overflow: 'hidden',
    background: PAPER,
} satisfies SxProps<Theme>;

export const ivizCardHeaderSx = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 12px',
    background: PAPER,
    borderBottom: DIVIDER,
} satisfies SxProps<Theme>;

export const ivizBadgeSx = {
    display: 'inline-block',
    background: '#1d4ed8',
    color: '#fff',
    fontSize: '0.72rem',
    fontWeight: 600,
    padding: '2px 8px',
    borderRadius: '4px',
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
} satisfies SxProps<Theme>;

export const ivizDatatypeSx = { fontSize: '0.78rem', color: TEXT_SECONDARY } satisfies SxProps<Theme>;

export const ivizFullscreenLinkSx = {
    marginLeft: 'auto',
    color: TEXT_SECONDARY,
    opacity: 0.6,
    transition: 'opacity 0.15s',
    '&:hover': { opacity: 1 },
} satisfies SxProps<Theme>;

export const ivizFrameSx = {
    width: '100%',
    height: '500px',
    border: 'none',
    display: 'block',
    [NARROW_VIEWPORT]: { height: '350px' },
} satisfies SxProps<Theme>;

export const ivizCaptionSx = {
    margin: '0',
    padding: '8px 12px',
    fontSize: '0.82rem',
    color: TEXT_SECONDARY,
    borderTop: DIVIDER,
    background: PAPER,
} satisfies SxProps<Theme>;

export const ivizThumbnailSx = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '280px',
    background: '#0d1b2a center/cover no-repeat',
    cursor: 'pointer',
} satisfies SxProps<Theme>;

// The overlay fills its thumbnail, so hovering the overlay is hovering the thumbnail.
export const ivizThumbnailOverlaySx = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
    background: 'rgba(0, 0, 0, 0.35)',
    transition: 'background 0.15s',
    '&:hover': { background: 'rgba(0, 0, 0, 0.2)' },
} satisfies SxProps<Theme>;

export const ivizThumbnailOverlayWithImageSx = { background: 'rgba(0, 0, 0, 0.45)' } satisfies SxProps<Theme>;

export const ivizThumbnailLabelSx = {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: '0.82rem',
    letterSpacing: '0.03em',
    textShadow: '0 1px 4px rgba(0, 0, 0, 0.6)',
} satisfies SxProps<Theme>;

export const pipelineAppsGridSx = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '16px',
} satisfies SxProps<Theme>;

export const pipelineAppCardSx = {
    display: 'grid',
    gridTemplateColumns: '52px minmax(0, 1fr) 20px',
    gap: '12px',
    alignItems: 'start',
    padding: '14px 16px',
    borderRadius: '14px',
    border: DIVIDER,
    background: PAPER,
    color: 'inherit',
    textDecoration: 'none',
    transition: 'all 0.2s ease',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
    '&:hover': {
        background: PAPER,
        borderColor: 'var(--mui-palette-divider)',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        transform: 'translateY(-2px)',
    },
} satisfies SxProps<Theme>;

export const pipelineAppAvatarSx = {
    width: '52px',
    height: '52px',
    borderRadius: '12px',
    objectFit: 'cover',
    background: SURFACE_MUTED,
    flexShrink: 0,
} satisfies SxProps<Theme>;

export const pipelineAppAvatarFallbackSx = {
    ...pipelineAppAvatarSx,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: PRIMARY,
    fontWeight: 700,
    fontSize: '1.2rem',
} satisfies SxProps<Theme>;

export const pipelineAppNameSx = {
    color: TEXT_PRIMARY,
    fontSize: '0.95rem',
    fontWeight: 700,
    lineHeight: 1.4,
} satisfies SxProps<Theme>;

export const pipelineAppDescriptionSx = {
    marginTop: '4px',
    color: TEXT_SECONDARY,
    fontSize: '0.8rem',
    lineHeight: 1.5,
    display: '-webkit-box',
    lineClamp: '2',
    WebkitLineClamp: '2',
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
} satisfies SxProps<Theme>;

export const pipelineAppDoiSx = {
    marginTop: '6px',
    color: TEXT_SECONDARY,
    fontSize: '0.7rem',
    fontFamily: "'Monaco', 'Menlo', monospace",
    whiteSpace: 'nowrap',
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
} satisfies SxProps<Theme>;

export const pipelineAppLinkIconSx = {
    color: TEXT_DISABLED,
    marginTop: '4px',
    transition: 'color 0.2s ease, transform 0.2s ease',
    flexShrink: 0,
} satisfies SxProps<Theme>;

// Applied while the card is hovered; the card tracks that itself, so no descendant selector is needed.
export const pipelineAppLinkIconHoveredSx = {
    color: PRIMARY,
    transform: 'translateX(2px)',
} satisfies SxProps<Theme>;
