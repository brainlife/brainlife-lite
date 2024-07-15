import { Box, Heading, Tab, TabList, Tabs, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Link, Outlet, matchPath, useLocation, useParams } from 'react-router-dom';
import '@features/Project/components/ProjectTabs.styles.css';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import Guard from '@components/Guard';
import useGetProjectById from '@/hooks/useGetProjectById';
import ProjectTabsLoadingSkeleton from '@features/Project/components/ProjectTabsLoadingSkeleton';
import AvatarProfileProjectUser from '@components/AvatarProfile/AvatarProfileProjectUser';
import { PROJECT_TABS } from '@features/Project/Project.types';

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
