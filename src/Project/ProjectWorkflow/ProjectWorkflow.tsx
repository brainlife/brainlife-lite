import { Box, Heading, Tab, TabList, Tabs, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Link, Outlet, matchPath, useLocation } from 'react-router-dom';

function ProjectWorkflow() {
    const { pathname } = useLocation();
    const currentIndex = useMemo(() => {
        if (matchPath('/projects/:projectId/Workflow', pathname)) return 0;
        if (matchPath('/projects/:projectId/participantinfo', pathname)) return 1;
        if (matchPath('/projects/:projectId/Workflow/database', pathname)) return 2;
        if (matchPath('/projects/:projectId/Workflow/automations*', pathname)) return 3;
        if (matchPath('/projects/:projectId/Workflow/jobs', pathname)) return 4;
        return -1;
    }, [pathname]);

    return (
        <Box>
            <Box my={6} mb={4}>
                <Tabs index={currentIndex} isFitted colorScheme="primary" variant="solid-rounded">
                    <TabList>
                        <Tab as={Link} to="" _hover={{ backgroundColor: 'primary.100', color: 'primary.800' }}>
                            <Heading size="md">Overview</Heading>
                        </Tab>
                        <Tab
                            as={Link}
                            to="participantinfo"
                            _hover={{ backgroundColor: 'primary.100', color: 'primary.800' }}
                        >
                            <Heading size="md">Participant Info</Heading>
                        </Tab>
                        <Tab
                            as={Link}
                            to="database"
                            display="flex"
                            alignItems="flex-end"
                            _hover={{ backgroundColor: 'primary.100', color: 'primary.800' }}
                        >
                            <Heading size="md">Data</Heading>
                            <Text ml="4px" mb="2px" fontSize="xs">
                                {' '}
                                (archive)
                            </Text>
                        </Tab>
                        <Tab
                            as={Link}
                            display="flex"
                            alignItems="flex-end"
                            to="automations"
                            _hover={{ backgroundColor: 'primary.100', color: 'primary.800' }}
                        >
                            <Heading size="md">Pipelines</Heading>
                            <Text ml="4px" mb="2px" fontSize="xs">
                                {' '}
                                (automation)
                            </Text>
                        </Tab>
                        <Tab
                            as={Link}
                            to="jobs"
                            display="flex"
                            alignItems="flex-end"
                            _hover={{ backgroundColor: 'primary.100', color: 'primary.800' }}
                        >
                            <Heading size="md">Processes</Heading>
                            <Text ml="4px" mb="2px" fontSize="xs">
                                {' '}
                                (jobs)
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

export default ProjectWorkflow;
