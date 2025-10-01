import { SIDEBAR_WIDTH, SIDEBAR_WIDTH_SMALL } from '@/App';
import { Avatar, Box, Divider, IconButton, Typography } from '@mui/material';
import { MenuIcon } from 'lucide-react';
import './Sidenav.styles.css';
import SidenavFooter from './SidenavFooter';
import SidenavGeneral from './SidenavGeneral';
import logo from '@/assets/logo.svg';

function Sidenav({ expanded, setExpanded }: { expanded: boolean; setExpanded: (expanded: boolean) => void }) {
    return (
        <Box
            style={{
                width: expanded ? SIDEBAR_WIDTH + 'px' : SIDEBAR_WIDTH_SMALL + 'px',
                minWidth: expanded ? SIDEBAR_WIDTH + 'px' : SIDEBAR_WIDTH_SMALL + 'px',
                height: '100vh',
                paddingRight: 0,
                position: 'fixed',
                top: 0,
                overflowX: 'hidden',
                display: 'flex',
                flexDirection: 'column',
            }}
            sx={{
                transition: '300ms ease-in-out',
                bgcolor: 'primary.main',
            }}
        >
            <Box
                style={{
                    marginBottom: '1rem',
                    display: 'flex',
                    justifyContent: expanded ? 'space-between' : 'center',
                    alignItems: 'center',
                }}
                sx={{ mx: 2, pt: 2 }}
            >
                <Typography
                    variant="h6"
                    color="primary.contrastText"
                    style={{ fontWeight: 'bold', textWrap: 'nowrap' }}
                    sx={{ display: expanded ? 'flex' : 'none', flexDirection: 'column', alignItems: 'flex-end' }}
                >
                    APEX Platform
                    <span style={{ fontSize: '10px', display: 'flex', alignItems: 'center' }}>
                        Powered by Brainlife
                        <Avatar src={logo} sx={{ width: '14px', height: '14px', marginLeft: '4px' }} />
                    </span>
                </Typography>
                <IconButton color="secondary" onClick={() => setExpanded(!expanded)}>
                    <MenuIcon size={24} color="white" />
                </IconButton>
            </Box>
            <Box style={{ display: 'flex', justifyContent: 'center' }} sx={{ mx: 2, mb: 1 }}>
                <Divider sx={{ bgcolor: 'white' }} />
            </Box>

            <Box style={{ overflowY: 'auto', overflowX: 'hidden' }} className="sidenav-scrollbar">
                <SidenavGeneral expanded={expanded} />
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
                <SidenavFooter expanded={expanded} />
            </Box>
        </Box>
    );
}

export default Sidenav;
