import { Box, Heading, Tab, TabList, Tabs, Text } from '@chakra-ui/react';
import { BarChart3, BookOpenText, BrainCircuit, NotepadText, SettingsIcon } from 'lucide-react';
import { useMemo } from 'react';
import { Link, Outlet, matchPath, useLocation } from 'react-router-dom';
import './ProjectTabs.styles.css';

function ProjectTags() {
    const { pathname } = useLocation();
    const currentIndex = useMemo(() => {
        if (matchPath('/projects/:projectId/overview', pathname)) return 0;
        if (matchPath('/projects/:projectId/data/*', pathname)) return 1;
        if (matchPath('/projects/:projectId/analysis', pathname)) return 2;
        if (matchPath('/projects/:projectId/publication', pathname)) return 3;
        if (matchPath('/projects/:projectId/settings', pathname)) return 4;
        return -1;
    }, [pathname]);

    return (
        <Box overflow="hidden" minH="500px">
            <Tabs
                index={currentIndex}
                padding="1px 0"
                overflowX="auto"
                isFitted
                variant="enclosed"
                colorScheme="primary"
            >
                <TabList>
                    <Tab as={Link} to="overview">
                        <Box display="flex" flexDirection="column" alignItems="start">
                            <Heading display="flex" alignItems="center" size="sm">
                                <NotepadText style={{ marginRight: '5px' }} /> Overview
                            </Heading>
                            <Text color="muted" fontSize="12px">
                                project summary
                            </Text>
                        </Box>
                    </Tab>
                    <Tab as={Link} to="data">
                        <Box display="flex" flexDirection="column" alignItems="start">
                            <Heading display="flex" alignItems="center" size="sm">
                                <BrainCircuit style={{ marginRight: '5px' }} /> Data
                            </Heading>
                            <Text color="muted" fontSize="12px">
                                jobs, automation, processing
                            </Text>
                        </Box>
                    </Tab>
                    <Tab as={Link} to="analysis">
                        <Box display="flex" flexDirection="column" alignItems="start">
                            <Heading display="flex" alignItems="center" size="sm">
                                <BarChart3 style={{ marginRight: '5px' }} /> Analysis
                            </Heading>
                            <Text textAlign="left" color="muted" fontSize="12px">
                                jupyter notebooks for analyzing data
                            </Text>
                        </Box>
                    </Tab>
                    <Tab as={Link} to="publication">
                        <Box display="flex" flexDirection="column" alignItems="start">
                            <Heading display="flex" alignItems="center" size="sm">
                                <BookOpenText style={{ marginRight: '5px' }} /> Publication
                            </Heading>
                            <Text color="muted" fontSize="12px">
                                share results
                            </Text>
                        </Box>
                    </Tab>
                    <Tab as={Link} to="settings">
                        <Box display="flex" flexDirection="column" alignItems="start">
                            <Heading display="flex" alignItems="center" size="sm">
                                <SettingsIcon style={{ marginRight: '5px' }} /> Settings
                            </Heading>
                            <Text textAlign="left" color="muted" fontSize="12px">
                                edit project details, user management
                            </Text>
                        </Box>
                    </Tab>
                </TabList>
            </Tabs>

            <Outlet />
        </Box>
    );
}

export default ProjectTags;
