import { Box, Heading, Tab, TabList, Tabs, Text } from '@chakra-ui/react';
import { BarChart3, BookOpenText, BrainCircuit, NotepadText } from 'lucide-react';
import { useMemo } from 'react';
import { Link, Outlet, matchPath, useLocation } from 'react-router-dom';
import './ProjectTabs.styles.css';

export const PROJECT_TABS = [
    {
        name: 'Project',
        link: '',
        icon: <NotepadText style={{ marginRight: '5px' }} />,
        description: 'summary and details',
        matchPath: '/projects/:projectId',
    },
    {
        name: 'Workflow',
        link: 'workflow',
        icon: <BrainCircuit style={{ marginRight: '5px' }} />,
        description: 'data, automations, jobs',
        matchPath: '/projects/:projectId/workflow/*',
    },
    {
        name: 'Analysis',
        link: 'analysis',
        icon: <BarChart3 style={{ marginRight: '5px' }} />,
        description: 'jupyter notebooks for analyzing data',
        matchPath: '/projects/:projectId/analysis',
    },
    {
        name: 'Publication',
        link: 'publications',
        icon: <BookOpenText style={{ marginRight: '5px' }} />,
        description: 'share results',
        matchPath: '/projects/:projectId/publications/*',
    },
];

function ProjectTags() {
    const { pathname } = useLocation();
    const currentIndex = useMemo(() => {
        let index = 0;
        for (const tab of PROJECT_TABS) {
            if (matchPath(tab.matchPath, pathname)) return index;
            index++;
        }

        return -1;
    }, [pathname]);

    return (
        <Box minH="500px">
            <Tabs
                index={currentIndex}
                padding="1px 0"
                overflowX="auto"
                isFitted
                variant="enclosed"
                colorScheme="primary"
            >
                <TabList>
                    {PROJECT_TABS.map((tab) => (
                        <Tab key={tab.name} as={Link} to={tab.link}>
                            <Box display="flex" flexDirection="column" alignItems="start">
                                <Heading display="flex" alignItems="center" size="sm">
                                    {tab.icon} {tab.name}
                                </Heading>
                                <Text color="muted" fontSize="12px">
                                    {tab.description}
                                </Text>
                            </Box>
                        </Tab>
                    ))}
                </TabList>
            </Tabs>

            <Outlet />
        </Box>
    );
}

export default ProjectTags;
