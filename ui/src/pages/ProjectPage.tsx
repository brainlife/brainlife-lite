import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Text } from '@chakra-ui/react';
import ProjectTabs from '../components/Project/ProjectTabs';
import { Link } from 'react-router-dom';

function ProjectPage() {
    return (
        <Box>
            <Breadcrumb mb={4}>
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to="/projects">
                        Home
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <Text color="secondary">My Project</Text>
                </BreadcrumbItem>
            </Breadcrumb>
            <ProjectTabs />
        </Box>
    );
}

export default ProjectPage;
