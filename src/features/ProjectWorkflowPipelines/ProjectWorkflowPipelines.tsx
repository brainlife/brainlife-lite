import useGetProjectById from '@/hooks/useGetProjectById';
import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Heading, Tab, TabList, Tabs, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Link, matchPath, Outlet, useLocation, useParams } from 'react-router-dom';

function ProjectWorkflowPipelines() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading } = useGetProjectById(projectId);

    const { pathname } = useLocation();
    const currentIndex = useMemo(() => {
        if (matchPath('/projects/:projectId/Workflow/processing/playground', pathname)) return 0;
        if (matchPath('/projects/:projectId/workflow/processing/pipeline', pathname)) return 1;
        return -1;
    }, [pathname]);

    if (isLoading) {
        return <>...loading</>;
    }

    return (
        <Box mb="12">
            <Breadcrumb mb="4">
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to="/projects">
                        Projects
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to={`/projects/${projectId}`}>
                        {data?.name}
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to={`/projects/${projectId}/workflow`}>
                        Workflow
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <Text color="secondary">Processing</Text>
                </BreadcrumbItem>
            </Breadcrumb>
            <Box display="flex" justifyContent="space-between" mb="4" alignItems="start">
                <Heading color="primary" size="md">
                    Data Processing
                </Heading>
            </Box>
            <Box mb="2">
                <Tabs index={currentIndex} size="lg" variant="enclosed">
                    <TabList>
                        <Tab as={Link} to="playground">
                            <Heading size="md" color="primary">
                                Playgrounds
                            </Heading>
                        </Tab>
                        <Tab as={Link} to="pipeline">
                            <Heading size="md" color="primary">
                                Pipeline
                            </Heading>
                        </Tab>
                    </TabList>
                </Tabs>
            </Box>

            <Outlet />
        </Box>
    );
}

export default ProjectWorkflowPipelines;
