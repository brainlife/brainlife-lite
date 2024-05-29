import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, Text } from '@chakra-ui/react';
import { Link, useParams } from 'react-router-dom';
import AppRoutesStyles from '../AppRoutes.styles';
import ProjectTabs from './ProjectTabs';

function ProjectPage() {
    const { projectId } = useParams<{ projectId: string }>();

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
                        <Text color="orange">My Project</Text>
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
