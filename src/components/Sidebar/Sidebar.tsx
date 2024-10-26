import logo from '@assets/logo.svg';
import { Box, Divider, Heading, Img } from '@chakra-ui/react';
import { useMemo } from 'react';
import { matchPath, useLocation, useParams } from 'react-router-dom';
import './Sidebar.styles.css';
import SidebarFooter from './SidebarFooter';
import SidebarGeneral from './SidebarGeneral';
import SidebarProjects from './SidebarProjects';

export const SIDEBAR_WIDTH = 220;

function Sidebar() {
    const { pathname } = useLocation();
    const { projectId } = useParams<{ projectId: string }>();
    const showProjectNavigation = useMemo(() => {
        return !!matchPath('/projects/:projectId/*', pathname) && !!projectId;
    }, [pathname, projectId]);

    return (
        <Box
            height="100vh"
            w={SIDEBAR_WIDTH + 'px'}
            minW={SIDEBAR_WIDTH + 'px'}
            bgColor="gray.700"
            pr="0"
            py="4"
            position="sticky"
            top="0"
            overflowX="hidden"
            display="flex"
            flexDirection="column"
        >
            <Box mb="2" display="flex" justifyContent="center" alignItems="center">
                <Img src={logo} mr="2" w="30px" h="30px" />
                <Heading size="sm" color="white">
                    Brainlife Lite
                </Heading>
            </Box>
            <Box display="flex" justifyContent="center" px="8" pb="2">
                <Divider bgColor="white" color="white" />
            </Box>

            <Box overflowY="auto" className="sidebar-scrollbar">
                <SidebarGeneral />
                {showProjectNavigation && <SidebarProjects />}
            </Box>

            <Box flexGrow="1" display="flex" justifyContent="center" alignItems="flex-end" w="100%">
                <SidebarFooter />
            </Box>
        </Box>
    );
}

export default Sidebar;
