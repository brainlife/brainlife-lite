import AppRoutesStyles from '@/AppRoutes.styles';
import { useAuth } from '@/contexts/AuthContext';
import BreadcrumbsChakra from '@/components/BreadcrumbsChakra';
import { Box, Heading, Tab, TabList, Tabs } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Link, Outlet, matchPath, useLocation } from 'react-router-dom';
import PublicProjects from './components/PublicProjects';

function ProjectsPage() {
    const { auth } = useAuth();
    const { pathname } = useLocation();
    const currentIndex = useMemo(() => {
        if (matchPath('/projects/myprojects', pathname)) return 0;
        if (matchPath('/projects/public', pathname)) return 1;
        return -1;
    }, [pathname]);

    if (!auth.payload.sub) {
        return (
            <Box display="flex">
                <Box margin={AppRoutesStyles.margin} w="100%">
                    <BreadcrumbsChakra mt="4" breadcrumbItems={[{ name: 'Projects' }]} />
                    <PublicProjects />
                </Box>
            </Box>
        );
    }

    return (
        <Box display="flex" w="100%">
            <Box margin={AppRoutesStyles.margin} w="100%">
                <BreadcrumbsChakra my="4" breadcrumbItems={[{ name: 'Projects' }]} />
                <Tabs index={currentIndex} colorScheme="primary" mb="6" variant="enclosed" size="lg">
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
