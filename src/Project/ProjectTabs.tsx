import { Box, Heading, Tab, TabList, Tabs, Text } from '@chakra-ui/react';
import { BarChart3, BookOpenText, BrainCircuit, NotepadText } from 'lucide-react';
import { useMemo } from 'react';
import { Link, Outlet, matchPath, useLocation, useParams } from 'react-router-dom';
import './ProjectTabs.styles.css';
import useProjectPrivileges from '../hooks/useProjectPrivileges';
import Guard from '../components/Guard';
import useGetProjectById from '../hooks/useGetProjectById';
import ProjectTabsLoadingSkeleton from './ProjectTabsLoadingSkeleton';
import AvatarProfileProjectUser from '../components/AvatarProfileProjectUser';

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
    const { projectId } = useParams<{ projectId: string }>();
    const { isAdmin, isLoading: projectPrivilegesIsLoading, isMember } = useProjectPrivileges(projectId);
    const { data, isLoading: getProjectIsLoading } = useGetProjectById(projectId);
    const currentIndex = useMemo(() => {
        let index = 0;
        for (const tab of PROJECT_TABS) {
            if (matchPath(tab.matchPath, pathname)) return index;
            index++;
        }

        return -1;
    }, [pathname]);

    const isAllowed = useMemo(() => {
        const path = PROJECT_TABS[currentIndex];
        if (path.name === 'Publication') {
            return isAdmin || isMember;
        } else {
            return true;
        }
    }, [currentIndex, isAdmin, isMember]);

    if (projectPrivilegesIsLoading || getProjectIsLoading) {
        return <ProjectTabsLoadingSkeleton />;
    }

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

            <Guard
                isAllowed={isAllowed}
                renderInstead={
                    <Box my="4">
                        <Text color="warning">
                            You do not have permission to access publications for this project. To request permission,
                            please contact one of the admins of this project:
                        </Text>
                        <Box>
                            <Box>
                                {(data?.admins || []).length === 0 && (
                                    <Text fontSize="sm" color="warning">
                                        No admins
                                    </Text>
                                )}
                                {(data?.admins || []).map((adminId) => (
                                    <AvatarProfileProjectUser key={adminId} userId={adminId} />
                                ))}
                            </Box>
                        </Box>
                    </Box>
                }
            >
                <Outlet />
            </Guard>
        </Box>
    );
}

export default ProjectTags;
