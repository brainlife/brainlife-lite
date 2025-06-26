import BreadcrumbsChakra from '@/components/BreadcrumbsChakra';
import useGetProjectById from '@/hooks/useGetProjectById';
import { Box, Heading, Tab, TabList, Tabs } from '@chakra-ui/react';
import { useEffect, useMemo } from 'react';
import { Link, matchPath, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';

function ProjectWorkflowProcessing() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading } = useGetProjectById(projectId);
    const navigate = useNavigate();

    const { pathname } = useLocation();
    const currentIndex = useMemo(() => {
        if (matchPath('/projects/:projectId/Workflow/processing/playground', pathname)) return 0;
        if (matchPath('/projects/:projectId/workflow/processing/pipeline', pathname)) return 1;
        return -1;
    }, [pathname]);

    useEffect(() => {
        if (!data) return;
        if (pathname === `/projects/${projectId}/workflow/processing`) {
            if ((data?.pipelines?.items || []).length > 0) {
                navigate('pipeline', { replace: true });
            }
        }
    }, [data, navigate, pathname, projectId]);

    if (isLoading) {
        return <>...loading</>;
    }

    return (
        <Box>
            <BreadcrumbsChakra
                mb="1"
                breadcrumbItems={[
                    { name: 'Projects', path: '/projects' },
                    { name: data?.name, path: `/projects/${projectId}` },
                    { name: 'Workflow', path: `/projects/${projectId}/workflow` },
                    { name: 'Processing' },
                ]}
            />
            <Box display="flex" justifyContent="space-between" mb="3" alignItems="start">
                <Heading color="primary" size="md">
                    Data Processing
                </Heading>
            </Box>
            <Box>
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

export default ProjectWorkflowProcessing;
