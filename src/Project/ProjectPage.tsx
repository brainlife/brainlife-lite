import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, Text } from '@chakra-ui/react';
import { Link, useParams } from 'react-router-dom';
import AppRoutesStyles from '../AppRoutes.styles';
import useGetProjectById from '../hooks/useGetProjectById';
import ProjectTabs from './ProjectTabs';
import ProjectTabsLoadingSkeleton from './ProjectTabsLoadingSkeleton';
import useProjectPrivileges from '../hooks/useProjectPrivileges';
import useGetParticipantsByProjectId from '../hooks/useGetParticipantsByProjectId';

function ProjectPage() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading: projectIsLoading, isError } = useGetProjectById(projectId);

    const { isAdmin, isLoading: projectPrivilegesIsLoading, isMember } = useProjectPrivileges(projectId);
    const canAccess = !projectIsLoading && (isAdmin || isMember);
    // preload this so that when we access the project page, we can detect if the accordion should be default open or not
    // if canAccess = false, then isLoading will be false
    const { isLoading: participantsIsLoading } = useGetParticipantsByProjectId(projectId, canAccess);

    if (projectIsLoading || projectPrivilegesIsLoading || participantsIsLoading) {
        return (
            <Box margin={AppRoutesStyles.margin}>
                <ProjectTabsLoadingSkeleton />
            </Box>
        );
    }

    if (isError) {
        return (
            <Box margin={AppRoutesStyles.margin}>
                <Text color="error">There was an error. Please refresh the page.</Text>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin}>
            <Box display="flex" justifyContent="space-between" my="2">
                <Breadcrumb mb={4}>
                    <BreadcrumbItem>
                        <BreadcrumbLink color="primary" as={Link} to="/projects">
                            Home
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbItem>
                        <Text color="secondary">{data?.name}</Text>
                    </BreadcrumbItem>
                </Breadcrumb>
                <Button
                    width="200px"
                    size="sm"
                    colorScheme="primary"
                    as={Link}
                    to={`/projects/${projectId}/playground`}
                >
                    Open playground
                </Button>
            </Box>

            <ProjectTabs />
        </Box>
    );
}

export default ProjectPage;
