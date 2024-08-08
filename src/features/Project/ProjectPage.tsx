import AppRoutesStyles from '@/AppRoutes.styles';
import Navbar from '@/components/Navbar/Navbar';
import Sidebar from '@/components/Sidebar/Sidebar';
import useGetParticipantsByProjectId from '@/hooks/useGetParticipantsByProjectId';
import useGetProjectById from '@/hooks/useGetProjectById';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import { Box, Text } from '@chakra-ui/react';
import ProjectPageLoadingSkeleton from '@features/Project/components/ProjectPageLoadingSkeleton';
import { Outlet, useParams } from 'react-router-dom';

function ProjectPage() {
    const { projectId } = useParams<{ projectId: string }>();
    const { isLoading: projectIsLoading, isError } = useGetProjectById(projectId); // preload project data for all child pages

    const { isAdmin, isLoading: projectPrivilegesIsLoading, isMember } = useProjectPrivileges(projectId);
    const canAccess = !projectIsLoading && (isAdmin || isMember);
    // preload this so that when we access the project page, we can detect if the accordion should be default open or not
    // if canAccess = false, then isLoading will be false
    const { isLoading: participantsIsLoading } = useGetParticipantsByProjectId(projectId, canAccess);

    if (projectIsLoading || projectPrivilegesIsLoading || participantsIsLoading) {
        return (
            <Box>
                <ProjectPageLoadingSkeleton />
            </Box>
        );
    }

    if (isError) {
        return (
            <Box>
                <Navbar />
                <Box margin={AppRoutesStyles.margin}>
                    <Text mt="4" color="error">
                        There was an error. Please refresh the page.
                    </Text>
                </Box>
            </Box>
        );
    }

    return (
        <Box display="flex">
            <Sidebar />
            <Box w="100%" pt="4" margin={AppRoutesStyles.margin}>
                <Outlet />
            </Box>
        </Box>
    );
}

export default ProjectPage;
