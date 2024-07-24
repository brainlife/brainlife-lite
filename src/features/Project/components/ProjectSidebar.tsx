import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import { Box, Link as ChakraLink, Heading, Text } from '@chakra-ui/react';
import ProjectSidebarListItem from '@features/Project/components/ProjectSidebarListItem';
import { PROJECT_TABS } from '@features/Project/Project.types';
import React from 'react';
import { Link, matchPath, useLocation, useParams } from 'react-router-dom';

function isAllowed(isAdmin: boolean, isMember: boolean, allowedRoles: string[] | undefined) {
    if (allowedRoles === undefined) return true;
    if (isAdmin) return true;
    if (allowedRoles.includes('member') && isMember) return true;
    return false;
}

function ProjectSidebar() {
    const { pathname } = useLocation();
    const { projectId } = useParams<{ projectId: string }>();
    const { isAdmin, isMember } = useProjectPrivileges(projectId);

    return (
        <Box
            height="100vh"
            w="270px"
            minW="270px"
            bgColor="gray.100"
            pr="0"
            py="4"
            position="sticky"
            top="0"
            overflowY="auto"
            overflowX="hidden"
        >
            <Box mb="4">
                <ChakraLink fontSize="sm" p="8" px="6" color="primary" as={Link} to="/projects">
                    Back to projects
                </ChakraLink>
            </Box>
            {PROJECT_TABS.map((tab) => (
                <React.Fragment key={tab.matchPath}>
                    <ProjectSidebarListItem
                        isVisible={isAllowed(isAdmin, isMember, tab.allowedRoles)}
                        selected={!!matchPath(tab.matchPath, pathname)}
                        labelContent={
                            <Box display="flex" flexDirection="column">
                                <Heading display="flex" alignItems="center" size="sm">
                                    {tab.icon} {tab.name}
                                </Heading>
                                <Text color="muted" fontSize="12px" mt="4px" ml="30px">
                                    {tab.description}
                                </Text>
                            </Box>
                        }
                        link={tab.link}
                    />
                    {tab.children.map((child) => (
                        <ProjectSidebarListItem
                            key={child.matchPath}
                            isVisible={isAllowed(isAdmin, isMember, child.allowedRoles)}
                            selected={!!matchPath(child.matchPath, pathname)}
                            buttonStyles={{
                                py: '4',
                            }}
                            labelContent={
                                <Box ml="16" display="flex" alignItems="start">
                                    <Box borderLeft="2px solid" borderBottom="2px solid" w="12px" h="12px"></Box>
                                    <Box ml="2" display="flex" flexDirection="column">
                                        <Heading display="flex" alignItems="center" size="sm">
                                            {child.icon} {child.name}
                                        </Heading>
                                        <Text color="muted" fontSize="12px">
                                            {child.description}
                                        </Text>
                                    </Box>
                                </Box>
                            }
                            link={child.link}
                        />
                    ))}
                </React.Fragment>
            ))}
        </Box>
    );
}

export default ProjectSidebar;
