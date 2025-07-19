import { Box, Divider, IconButton, Typography } from '@mui/material';
import './Sidebar.styles.css';
import SidebarFooter from './SidebarFooter';
import SidebarGeneral from './SidebarGeneral';
import { MenuIcon } from 'lucide-react';
import { useState } from 'react';

export const SIDEBAR_WIDTH = 240;
export const SIDEBAR_WIDTH_SMALL = 60;

const LOCAL_STORAGE_KEY_PREFIX = 'sidebar-expanded-state';

function Sidebar() {
    const [expanded, setExpanded] = useState(() => {
        const value = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX);
        if (!value) return true;
        return value === 'true';
    });

    const handleToggleSidebar = () => {
        setExpanded((prev) => {
            localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX, `${!prev}`);
            return !prev;
        });
    };

    return (
        <Box
            style={{
                width: expanded ? SIDEBAR_WIDTH + 'px' : SIDEBAR_WIDTH_SMALL + 'px',
                minWidth: expanded ? SIDEBAR_WIDTH + 'px' : SIDEBAR_WIDTH_SMALL + 'px',
                height: '100vh',
                paddingRight: 0,
                position: 'sticky',
                top: 0,
                overflowX: 'hidden',
                display: 'flex',
                flexDirection: 'column',
            }}
            sx={{ transition: '300ms ease-in-out', bgcolor: '#2d3748' }} // TODO: we have to hardcode this because chakra styling is overriding it. We need to replace this with "primary..." when we remove chakra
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
                    sx={{ display: expanded ? 'block' : 'none' }}
                >
                    Brainlife Lite
                </Typography>
                <IconButton color="secondary" onClick={handleToggleSidebar}>
                    <MenuIcon size={24} color="white" />
                </IconButton>
            </Box>
            <Box style={{ display: 'flex', justifyContent: 'center' }} sx={{ mx: 2, mb: 1 }}>
                <Divider sx={{ bgcolor: 'white' }} />
            </Box>

            <Box
                style={{
                    overflowY: 'auto',
                    overflowX: 'hidden',
                }}
                className="sidebar-scrollbar"
            >
                <SidebarGeneral expanded={expanded} />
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
                <SidebarFooter expanded={expanded} />
            </Box>
        </Box>
    );
}

export default Sidebar;
