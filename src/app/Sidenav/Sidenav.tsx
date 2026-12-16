import useBrainlifeLogo from './useBrainlifeLogo';
import { SIDEBAR_WIDTH, SIDEBAR_WIDTH_SMALL, SIDENAV_SIDE_PADDING } from './Sidenav.types';
import SidenavDocsLink from './SidenavDocsLink';
import SidenavFooter from './SidenavFooter';
import SidenavMain from './SidenavMain';
import { Box, IconButton, Stack, Typography } from '@mui/material';
import { MenuIcon } from 'lucide-react';

function Sidenav({
    sidenavExpanded,
    setSidenavExpanded,
}: {
    sidenavExpanded: boolean;
    setSidenavExpanded: (sidenavExpanded: boolean) => void;
}) {
    const brainlifelogo = useBrainlifeLogo();
    return (
        <Box
            sx={{
                width: sidenavExpanded ? SIDEBAR_WIDTH : SIDEBAR_WIDTH_SMALL,
                minWidth: sidenavExpanded ? SIDEBAR_WIDTH : SIDEBAR_WIDTH_SMALL,
                borderRight: '1px solid',
                borderColor: 'divider',
                height: '100vh',
                position: 'fixed',
                top: 0,
                overflowX: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxSizing: 'border-box',
                px: SIDENAV_SIDE_PADDING,
                transition: '300ms ease-in-out',
                bgcolor: 'nav',
            }}
        >
            <Box
                sx={{
                    mb: 1,
                    display: 'flex',
                    justifyContent: sidenavExpanded ? 'space-between' : 'center',
                    alignItems: 'center',
                    width: '100%',
                    pt: 1.5,
                    overflow: 'hidden',
                    flexShrink: 0,
                }}
            >
                <Stack
                    direction="row"
                    alignItems="center"
                    gap={1.5}
                    ml={1}
                    sx={{ display: sidenavExpanded ? 'flex' : 'none' }}
                >
                    <img
                        src={brainlifelogo}
                        alt="brainlife.io"
                        style={{
                            width: '24px',
                            height: '24px',
                        }}
                    />
                    {/* wordmark as on the website header: name semibold, ".io" medium in the secondary text color */}
                    <Typography
                        variant="subtitle2"
                        sx={{
                            gap: 1,
                            minWidth: 0,
                            fontSize: '1rem',
                            fontWeight: 600,
                            letterSpacing: '-0.02em',
                            color: 'text.primary',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        brainlife
                        <Box component="span" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                            .io
                        </Box>
                    </Typography>
                </Stack>
                <IconButton size="small" onClick={() => setSidenavExpanded(!sidenavExpanded)} sx={{ flexShrink: 0 }}>
                    {sidenavExpanded ? (
                        <MenuIcon size={20} />
                    ) : (
                        <Box
                            component="img"
                            src={brainlifelogo}
                            alt="brainlife.io"
                            sx={{
                                width: '24px',
                                height: '24px',
                            }}
                        ></Box>
                    )}
                </IconButton>
            </Box>

            <Box
                sx={{
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    scrollbarColor: 'var(--mui-palette-surfaceMutedHover) var(--mui-palette-nav)',
                }}
            >
                <SidenavMain sidenavExpanded={sidenavExpanded} />
            </Box>

            <Box
                style={{
                    flexGrow: 1,
                    marginBottom: '0.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    width: '100%',
                }}
            >
                <SidenavDocsLink sidenavExpanded={sidenavExpanded} />
                <SidenavFooter sidenavExpanded={sidenavExpanded} />
            </Box>
        </Box>
    );
}

export default Sidenav;
