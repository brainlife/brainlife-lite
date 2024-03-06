import { Box, Tab, TabList, Tabs } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Link, Outlet, matchPath, useLocation } from 'react-router-dom';

function ProjectsPage() {
    const { pathname } = useLocation();
    const currentIndex = useMemo(() => {
        if (matchPath('/projects/myprojects', pathname)) return 0;
        if (matchPath('/projects/public', pathname)) return 1;
        return -1;
    }, [pathname]);

    return (
        <Box py={5}>
            <Tabs index={currentIndex} mb="6" colorScheme="primary" variant="enclosed" size="lg">
                <TabList>
                    <Tab as={Link} to="/projects/myprojects">
                        My Projects
                    </Tab>
                    <Tab as={Link} to="/projects/public">
                        Browse Public Projects
                    </Tab>
                </TabList>
            </Tabs>

            {pathname}

            <Outlet />
        </Box>
    );
}

export default ProjectsPage;
