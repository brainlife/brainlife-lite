import useGetProjectById from '@hooks/useGetProjectById';
import { AddIcon } from '@chakra-ui/icons';
import {
    Box,
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    Button,
    Heading,
    Tab,
    TabList,
    Tabs,
    Text,
} from '@chakra-ui/react';
import { useMemo } from 'react';
import { Link, matchPath, Outlet, useLocation, useParams } from 'react-router-dom';

function ProjectWorkflowData() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);

    const { pathname } = useLocation();
    const currentIndex = useMemo(() => {
        if (matchPath('/projects/:projectId/Workflow/data/objects', pathname)) return 0;
        if (matchPath('/projects/:projectId/workflow/data/subjects', pathname)) return 1;
        return -1;
    }, [pathname]);

    return (
        <Box>
            <Breadcrumb mb="4">
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to="/projects">
                        Projects
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to={`/projects/${projectId}/workflow`}>
                        {data?.name}
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to={`/projects/${projectId}`}>
                        Workflow
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <Text color="secondary">{currentIndex === 0 ? 'Data Objects' : 'Subject Data'}</Text>
                </BreadcrumbItem>
            </Breadcrumb>
            <Box display="flex" justifyContent="space-between" alignItems="start">
                <Heading color="primary" size="md">
                    Data
                </Heading>
                <Button leftIcon={<AddIcon />} w="200px" colorScheme="primary">
                    Upload data
                </Button>
            </Box>
            <Tabs index={currentIndex} size="lg" variant="enclosed">
                <TabList>
                    <Tab as={Link} to="objects">
                        Data Objects
                    </Tab>
                    <Tab as={Link} to="subjects">
                        Subject Data
                    </Tab>
                </TabList>
            </Tabs>

            <Outlet />
        </Box>
    );
}

export default ProjectWorkflowData;
