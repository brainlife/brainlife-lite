import { Box, Tab, TabList, Tabs } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Link, Outlet, matchPath, useLocation } from 'react-router-dom';
import AppRoutesStyles from '@/AppRoutes.styles';
import Navbar from '@components/Navbar/Navbar';

function ProjectsPage() {
    const { pathname } = useLocation();
    const currentIndex = useMemo(() => {
        if (matchPath('/projects/myprojects', pathname)) return 0;
        if (matchPath('/projects/public', pathname)) return 1;
        return -1;
    }, [pathname]);

    return (
        <Box margin={AppRoutesStyles.margin}>
            <Navbar />
            <Tabs index={currentIndex} colorScheme="primary" mb="6" variant="enclosed" size="lg">
                <TabList>
                    <Tab as={Link} to="/projects/myprojects">
                        My Projects
                    </Tab>
                    <Tab as={Link} to="/projects/public">
                        Browse Public Projects
                    </Tab>
                </TabList>
            </Tabs>
            <Outlet />
        </Box>
    );
}

export default ProjectsPage;
