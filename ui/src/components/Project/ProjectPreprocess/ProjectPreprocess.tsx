import { Box, Heading, Tab, TabList, Tabs, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Link, Outlet, matchPath, useLocation } from 'react-router-dom';

function ProjectPreprocess() {
    const { pathname } = useLocation();
    const currentIndex = useMemo(() => {
        if (matchPath('/projects/:projectId/preprocess', pathname)) return 0;
        if (matchPath('/projects/:projectId/preprocess/database', pathname)) return 1;
        if (matchPath('/projects/:projectId/preprocess/automations*', pathname)) return 2;
        if (matchPath('/projects/:projectId/preprocess/jobs', pathname)) return 3;
        return -1;
    }, [pathname]);

    return (
        <Box>
            <Box my={6} mb={4}>
                <Tabs index={currentIndex} isFitted colorScheme="primary" variant="solid-rounded">
                    <TabList>
                        <Tab as={Link} to="" _hover={{ backgroundColor: 'primary.500', color: 'white' }}>
                            <Heading size="md">Overview</Heading>
                        </Tab>
                        <Tab as={Link} to="database" _hover={{ backgroundColor: 'primary.500', color: 'white' }}>
                            <Heading size="md">Data</Heading>
                            <Text ml="4px" fontSize="xs">
                                {' '}
                                (archive)
                            </Text>
                        </Tab>
                        <Tab as={Link} to="automations" _hover={{ backgroundColor: 'primary.500', color: 'white' }}>
                            <Heading size="md">Automations</Heading>
                            <Text ml="4px" fontSize="xs">
                                {' '}
                                (pipeline)
                            </Text>
                        </Tab>
                        <Tab as={Link} to="jobs" _hover={{ backgroundColor: 'primary.500', color: 'white' }}>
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

export default ProjectPreprocess;
