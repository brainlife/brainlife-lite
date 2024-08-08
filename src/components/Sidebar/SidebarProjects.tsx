import useGetProjectById from '@/hooks/useGetProjectById';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import { Box, Heading, Skeleton, Text } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import { SIDEBAR_PROJECT_TABS } from './Sidebar.types';
import SidebarListItem from './SidebarListItem';

function isAllowed(isAdmin: boolean, isMember: boolean, allowedRoles: string[] | undefined) {
    if (allowedRoles === undefined) return true;
    if (isAdmin) return true;
    if (allowedRoles.includes('member') && isMember) return true;
    return false;
}

function SidebarProjects() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading, isError } = useGetProjectById(projectId);
    const { isAdmin, isMember } = useProjectPrivileges(projectId);

    if (isLoading) {
        return <Skeleton h="362px" mx="4" />;
    }

    if (isError) {
        return (
            <Text px="8" py="2" color="error">
                Could not load project
            </Text>
        );
    }

    return (
        <Box color="gray.200" w="100%" px="4" py="2">
            <Heading size="sm" px="4" color="gray.400" mb="2" noOfLines={2}>
                {data?.name}
            </Heading>
            {SIDEBAR_PROJECT_TABS.map((item) => {
                return (
                    <SidebarListItem
                        key={item.name}
                        isVisible={isAllowed(isAdmin, isMember, item.allowedRoles)}
                        {...item}
                    />
                );
            })}
        </Box>
    );
}

export default SidebarProjects;
