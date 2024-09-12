import AppRoutesStyles from '@/AppRoutes.styles';
import { getAuth } from '@/Auth';
import Breadcrumbs from '@/components/Breadcrumbs';
import Sidebar from '@/components/Sidebar/Sidebar';
import { Box, Heading, Tab, TabList, Tabs } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Link, Outlet, matchPath, useLocation } from 'react-router-dom';
import PublicProjects from './components/PublicProjects';

function ProjectsPage() {
    const { isAuthenticated } = getAuth();
    const { pathname } = useLocation();
    const currentIndex = useMemo(() => {
        if (matchPath('/projects/myprojects', pathname)) return 0;
        if (matchPath('/projects/public', pathname)) return 1;
        return -1;
    }, [pathname]);

    if (!isAuthenticated) {
        return (
            <Box display="flex">
                <Sidebar />
                <Box margin={AppRoutesStyles.margin} w="100%">
                    <Breadcrumbs mt="4" breadcrumbItems={[{ name: 'Projects', isActive: true }]} />
                    <PublicProjects />
                </Box>
            </Box>
        );
    }

    return (
        <Box display="flex">
            <Sidebar />
            <Box margin={AppRoutesStyles.margin} w="100%">
                <Breadcrumbs mt="4" breadcrumbItems={[{ name: 'Projects', isActive: true }]} />
                <Tabs mt="4" index={currentIndex} colorScheme="primary" mb="6" variant="enclosed" size="lg">
                    <TabList>
                        <Tab as={Link} to="/projects/myprojects">
                            <Heading size="md" color="primary">
                                My Projects
                            </Heading>
                        </Tab>
                        <Tab as={Link} to="/projects/public">
                            <Heading size="md" color="primary">
                                Browse Public Projects
                            </Heading>
                        </Tab>
                    </TabList>
                </Tabs>
                <Outlet />
            </Box>
        </Box>
    );
}

export default ProjectsPage;
