import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, Text } from '@chakra-ui/react';
import { Link, useParams } from 'react-router-dom';
import AppRoutesStyles from '../AppRoutes.styles';
import useGetProjectById from '../hooks/useGetProjectById';
import ProjectTabs from './ProjectTabs';
import ProjectTabsLoadingSkeleton from './ProjectTabsLoadingSkeleton';

function ProjectPage() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading, isError } = useGetProjectById(projectId);

    if (isLoading) {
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
