import { Box, Heading, Tab, TabList, Tabs, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Link, Outlet, matchPath, useLocation } from 'react-router-dom';

function ProjectData() {
    const { pathname } = useLocation();
    const currentIndex = useMemo(() => {
        if (matchPath('/projects/:projectId/data/database', pathname)) return 0;
        if (matchPath('/projects/:projectId/data/automations', pathname)) return 1;
        if (matchPath('/projects/:projectId/data/jobs', pathname)) return 2;
        return -1;
    }, [pathname]);

    return (
        <Box>
            <Box my={8} mb={10}>
                <Tabs index={currentIndex} isFitted colorScheme="primary" variant="solid-rounded">
                    <TabList>
                        <Tab as={Link} to="database" _hover={{ backgroundColor: 'hover' }}>
                            <Heading size="md">Project Data</Heading>
                            <Text ml="4px" fontSize="xs">
                                {' '}
                                (archive)
                            </Text>
                        </Tab>
                        <Tab as={Link} to="automations" _hover={{ backgroundColor: 'hover' }}>
                            <Heading size="md">Automations</Heading>
                            <Text ml="4px" fontSize="xs">
                                {' '}
                                (pipeline)
                            </Text>
                        </Tab>
                        <Tab as={Link} to="jobs" _hover={{ backgroundColor: 'hover' }}>
                            <Heading size="md">Jobs</Heading>
                            <Text ml="4px" fontSize="xs">
                                {' '}
                                (preprocess)
                            </Text>
                        </Tab>
                    </TabList>
                </Tabs>
            </Box>

            <Box>
                <Outlet />
            </Box>
        </Box>
    );
}

export default ProjectData;
