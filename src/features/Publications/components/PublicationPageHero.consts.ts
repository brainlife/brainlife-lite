import {
    pathBrowserGridSx,
    pathBrowserNarrowGridSx,
    pathBrowserRootSx,
    pathBrowserToolbarSx,
} from '@/ui/pathBrowser.consts';
import type { SxProps, Theme } from '@mui/material';

/**
 * Look of the publication page hero, tabs strip, content cards and footer, shared by the page header and the loading
 * skeleton. Each value is the winning result of the old global `PublicationPage.pub2.css` rules; `PublicationPagePub2`
 * still uses those rules until it is converted.
 */
const NARROW_VIEWPORT = '@media (max-width:768px)';
const CONTENT_BORDER = '1px solid var(--mui-palette-divider)';

export const heroSx = {
    position: 'relative',
    minHeight: '468px',
    backgroundColor: '#0d1f3c',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    [NARROW_VIEWPORT]: { minHeight: '368px' },
} satisfies SxProps<Theme>;

export const heroBackgroundImageSx = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: 'center',
    pointerEvents: 'none',
    zIndex: 0,
} satisfies SxProps<Theme>;

export const heroOverlaySx = {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
} satisfies SxProps<Theme>;

export const heroNavSx = {
    position: 'relative',
    zIndex: 10,
    padding: '14px 24px',
    background: 'rgba(0, 0, 0, 0.18)',
    backdropFilter: 'blur(4px)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    [NARROW_VIEWPORT]: { paddingLeft: '16px', paddingRight: '16px' },
} satisfies SxProps<Theme>;

export const heroNavInnerSx = {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
    [NARROW_VIEWPORT]: { flexDirection: 'column', alignItems: 'flex-start' },
} satisfies SxProps<Theme>;

export const heroBodySx = {
    position: 'relative',
    zIndex: 10,
    flex: 1,
    display: 'flex',
    alignItems: 'flex-end',
    padding: '24px 24px 36px',
    [NARROW_VIEWPORT]: { padding: '48px 16px 24px' },
} satisfies SxProps<Theme>;

export const heroBodyInnerSx = {
    maxWidth: '1200px',
    width: '100%',
    margin: '0 auto',
} satisfies SxProps<Theme>;

export const heroTitleBlockSx = { maxWidth: '800px' } satisfies SxProps<Theme>;

export const heroNameSx = {
    fontSize: '2.6rem',
    fontWeight: 800,
    color: '#fff',
    margin: '0 0 8px',
    lineHeight: 1.15,
    textShadow: '0 2px 12px rgba(0, 0, 0, 0.4)',
    letterSpacing: '-0.5px',
    [NARROW_VIEWPORT]: { fontSize: '1.7rem' },
} satisfies SxProps<Theme>;

export const heroSubtitleSx = {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: '1.05rem',
    margin: '0 0 16px',
    lineHeight: 1.55,
    textShadow: '0 1px 6px rgba(0, 0, 0, 0.3)',
    maxWidth: '640px',
    [NARROW_VIEWPORT]: { fontSize: '0.92rem' },
} satisfies SxProps<Theme>;

export const heroBadgesSx = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    alignItems: 'center',
} satisfies SxProps<Theme>;

export const metaBadgeSx = {
    display: 'inline-flex',
    alignItems: 'center',
    background: 'rgba(255, 255, 255, 0.13)',
    color: 'rgba(255, 255, 255, 0.92)',
    borderRadius: '20px',
    padding: '4px 12px',
    fontSize: '0.78rem',
    border: '1px solid rgba(255, 255, 255, 0.22)',
    backdropFilter: 'blur(4px)',
    textDecoration: 'none',
    gap: '6px',
} satisfies SxProps<Theme>;

const metaBadgeLinkHoverSx = {
    background: 'rgba(255, 255, 255, 0.22)',
    color: '#fff',
    textDecoration: 'none',
};

export const metaBadgeDoiSx = {
    ...metaBadgeSx,
    // Kebab-case on purpose: sx reads fontFamily: 'monospace' as the theme's monospace stack, not the CSS keyword.
    'font-family': 'monospace',
    fontSize: '0.76rem',
    letterSpacing: '0.02em',
    '&:hover': metaBadgeLinkHoverSx,
} satisfies SxProps<Theme>;

export const metaBadgeAwsSx = {
    ...metaBadgeSx,
    '&:hover': metaBadgeLinkHoverSx,
} satisfies SxProps<Theme>;

const metaBadgeTagSx = {
    ...metaBadgeSx,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    fontSize: '0.68rem',
    fontWeight: 600,
};

export const metaBadgeTopicSx = {
    ...metaBadgeTagSx,
    background: 'rgba(38, 147, 255, 0.28)',
} satisfies SxProps<Theme>;

export const metaBadgeOntologySx = {
    ...metaBadgeTagSx,
    background: 'rgba(80, 200, 160, 0.3)',
    borderColor: 'rgba(151, 239, 205, 0.45)',
} satisfies SxProps<Theme>;

export const awsLogoSx = {
    height: '18px',
    width: 'auto',
    display: 'inline-block',
    verticalAlign: 'middle',
} satisfies SxProps<Theme>;

export const heroTabsSx = {
    position: 'relative',
    zIndex: 10,
    background: 'rgba(0, 0, 0, 0.3)',
    backdropFilter: 'blur(6px)',
    borderTop: '1px solid rgba(255, 255, 255, 0.12)',
} satisfies SxProps<Theme>;

export const heroTabsInnerSx = {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 24px',
    display: 'flex',
    overflowX: 'auto',
    [NARROW_VIEWPORT]: { padding: '0 16px' },
} satisfies SxProps<Theme>;

export const heroActiveTabSx = {
    padding: '14px 24px',
    color: '#fff',
    fontSize: '0.88rem',
    fontWeight: 600,
    whiteSpace: 'nowrap',
    borderBottom: '3px solid #4fc3f7',
    letterSpacing: '0.02em',
    background: 'rgba(255, 255, 255, 0.09)',
    cursor: 'pointer',
    transition: 'color 0.15s, border-color 0.15s, background 0.15s',
    [NARROW_VIEWPORT]: { padding: '12px 16px', fontSize: '0.82rem' },
} satisfies SxProps<Theme>;

export const pageRootSx = {
    margin: 0,
    width: '100%',
    minHeight: '100vh',
    background: 'var(--mui-palette-background-default)',
    [NARROW_VIEWPORT]: { margin: '-16px -16px 0' },
} satisfies SxProps<Theme>;

export const contentSx = {
    background: 'var(--mui-palette-background-default)',
    padding: '36px 0',
} satisfies SxProps<Theme>;

export const contentInnerSx = {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 24px',
    [NARROW_VIEWPORT]: { paddingLeft: '16px', paddingRight: '16px' },
} satisfies SxProps<Theme>;

export const contentGroupSx = {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
} satisfies SxProps<Theme>;

export const contentSectionSx = {
    background: 'var(--mui-palette-background-paper)',
    borderRadius: '8px',
    boxShadow: '0 1px 4px rgba(0, 0, 0, 0.07)',
    padding: '24px 28px',
    [NARROW_VIEWPORT]: { padding: '16px' },
} satisfies SxProps<Theme>;

export const contentSectionHeaderSx = {
    display: 'flex',
    alignItems: 'baseline',
    gap: '10px',
    marginBottom: '16px',
    borderBottom: CONTENT_BORDER,
    paddingBottom: '10px',
} satisfies SxProps<Theme>;

export const footerSx = {
    background: 'var(--mui-palette-background-paper)',
    borderTop: CONTENT_BORDER,
    padding: '40px 0 20px',
} satisfies SxProps<Theme>;

export const footerInnerSx = {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 24px',
    [NARROW_VIEWPORT]: { paddingLeft: '16px', paddingRight: '16px' },
} satisfies SxProps<Theme>;

export const footerSectionSx = { marginBottom: '32px' } satisfies SxProps<Theme>;

export const skeletonFileBrowserSx = {
    ...pathBrowserRootSx,
    border: CONTENT_BORDER,
} satisfies SxProps<Theme>;

export const skeletonFileBrowserToolbarSx = {
    ...pathBrowserToolbarSx,
    borderBottom: CONTENT_BORDER,
} satisfies SxProps<Theme>;

// PublicationSettingsGroups.css loads after PublicationPage.pub2.css, so its 320px won over pub2's 360px.
export const skeletonFileBrowserTableSx = {
    maxHeight: '320px',
    overflow: 'auto',
} satisfies SxProps<Theme>;

export const skeletonFileBrowserRowSx = {
    ...pathBrowserGridSx,
    ...pathBrowserNarrowGridSx,
} satisfies SxProps<Theme>;

export const skeletonFileBrowserRowDividerSx = { borderTop: CONTENT_BORDER } satisfies SxProps<Theme>;
