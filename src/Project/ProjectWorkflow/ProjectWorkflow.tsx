import { Box, Button, Heading, Tab, TabList, Tabs, Text } from '@chakra-ui/react';
import { Shapes } from 'lucide-react';
import { useMemo } from 'react';
import { Link, Outlet, matchPath, useLocation, useParams } from 'react-router-dom';

function ProjectWorkflow() {
    const { projectId } = useParams<{ projectId: string }>();
    const { pathname } = useLocation();
    const currentIndex = useMemo(() => {
        if (matchPath('/projects/:projectId/Workflow', pathname)) return 0;
        if (matchPath('/projects/:projectId/workflow/participantinfo', pathname)) return 1;
        if (matchPath('/projects/:projectId/Workflow/database', pathname)) return 2;
        if (matchPath('/projects/:projectId/Workflow/automations*', pathname)) return 3;
        if (matchPath('/projects/:projectId/Workflow/jobs', pathname)) return 4;
        return -1;
    }, [pathname]);

    return (
        <Box>
            <Box my="4">
                <Box textAlign="end" mb="4" display="flex" alignItems="center" justifyContent="space-between">
                    <Heading size="md" color="primary">
                        Workflow for this project
                    </Heading>
                    <Button
                        width="calc(100% / 5)"
                        colorScheme="primary"
                        as={Link}
                        to={`/projects/${projectId}/playground`}
                        leftIcon={<Shapes />}
                    >
                        Open playground
                    </Button>
                </Box>
                <Tabs index={currentIndex} isFitted colorScheme="primary" variant="solid-rounded">
                    <TabList>
                        <Tab as={Link} to="" _hover={{ backgroundColor: 'primary.100', color: 'primary.800' }}>
                            <Heading size="sm">Overview</Heading>
                        </Tab>
                        <Tab
                            as={Link}
                            to="participantinfo"
                            _hover={{ backgroundColor: 'primary.100', color: 'primary.800' }}
                        >
                            <Heading size="sm">Participant Info</Heading>
                        </Tab>
                        <Tab
                            as={Link}
                            to="database"
                            display="flex"
                            alignItems="flex-end"
                            _hover={{ backgroundColor: 'primary.100', color: 'primary.800' }}
                        >
                            <Heading size="sm">Data</Heading>
                            <Text ml="4px" fontSize="xs">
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
                            <Heading size="sm">Pipelines</Heading>
                            <Text ml="4px" fontSize="xs">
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
                            <Heading size="sm">Processes</Heading>
                            <Text ml="4px" fontSize="xs">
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
