import AppRoutesStyles from '@/AppRoutes.styles';
import Navbar from '@/components/Navbar/Navbar';
import useGetParticipantsByProjectId from '@/hooks/useGetParticipantsByProjectId';
import useGetProjectById from '@/hooks/useGetProjectById';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import { Box, Text } from '@chakra-ui/react';
import ProjectSidebar from '@features/Project/components//ProjectSidebar';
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
            <Box margin={AppRoutesStyles.margin}>
                <Navbar />
                <Text color="error">There was an error. Please refresh the page.</Text>
            </Box>
        );
    }

    return (
        <Box>
            <Box display="flex">
                <ProjectSidebar />
                <Box
                    w="100%"
                    margin={{
                        base: '0 1rem',
                        md: '0 2rem',
                        lg: '0 4rem',
                        xl: '0 6rem',
                    }}
                >
                    <Navbar />
                    <Outlet />
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectPage;
