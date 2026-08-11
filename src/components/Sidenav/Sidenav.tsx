import { SIDEBAR_WIDTH, SIDEBAR_WIDTH_SMALL, SIDENAV_SIDE_PADDING } from '@/components/Sidenav/Sidenav.types';
import SidenavFooter from '@/components/Sidenav/SidenavFooter';
import SidenavMain from '@/components/Sidenav/SidenavMain';
import { Box, Divider, IconButton, Typography } from '@mui/material';
import { MenuIcon } from 'lucide-react';
import '@/components/Sidenav/Sidenav.styles.css';
import brainlifelogo from '@/assets/logo.svg';

function Sidenav({
    sidenavExpanded,
    setSidenavExpanded,
}: {
    sidenavExpanded: boolean;
    setSidenavExpanded: (sidenavExpanded: boolean) => void;
}) {
    return (
        <Box
            sx={{
                width: sidenavExpanded ? SIDEBAR_WIDTH : SIDEBAR_WIDTH_SMALL,
                minWidth: sidenavExpanded ? SIDEBAR_WIDTH : SIDEBAR_WIDTH_SMALL,
                height: '100vh',
                position: 'fixed',
                top: 0,
                overflowX: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxSizing: 'border-box',
                px: SIDENAV_SIDE_PADDING,
                transition: '300ms ease-in-out',
                bgcolor: 'primary.main',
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
                <img
                    src={brainlifelogo}
                    alt="BrainLife"
                    style={{
                        width: '24px',
                        display: sidenavExpanded ? 'block' : 'none',
                        height: '24px',
                    }}
                />
                <Typography
                    variant="subtitle2"
                    sx={{
                        display: sidenavExpanded ? 'block' : 'none',
                        gap: 1,
                        minWidth: 0,
                        fontSize: '1.2rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        color: 'primary.contrastText',
                        fontWeight: 500,
                        letterSpacing: '0.2em',
                    }}
                >
                    BRAINLIFE
                </Typography>
                <IconButton
                    color="inherit"
                    size="small"
                    onClick={() => setSidenavExpanded(!sidenavExpanded)}
                    sx={{ color: 'primary.contrastText', flexShrink: 0 }}
                >
                    {sidenavExpanded ? (
                        <MenuIcon size={20} />
                    ) : (
                        <Box
                            component="img"
                            src={brainlifelogo}
                            alt="BrainLife"
                            sx={{
                                width: '28px',
                                height: '28px',
                            }}
                        ></Box>
                    )}
                </IconButton>
            </Box>
            <Divider sx={{ bgcolor: 'grey.800', mb: 0.5 }} />

            <Box style={{ overflowY: 'auto', overflowX: 'hidden' }} className="sidenav-scrollbar">
                <SidenavMain sidenavExpanded={sidenavExpanded} />
            </Box>

            <Box
                style={{
                    flexGrow: 1,
                    marginBottom: '0.5rem',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'flex-end',
                    width: '100%',
                }}
            >
                <SidenavFooter sidenavExpanded={sidenavExpanded} />
            </Box>
        </Box>
    );
}

export default Sidenav;
