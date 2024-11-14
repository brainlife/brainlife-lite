import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Box } from '@chakra-ui/react';
import useGetProjectById from '@hooks/useGetProjectById';
import { useMemo } from 'react';
import { matchPath, Outlet, useLocation, useParams } from 'react-router-dom';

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
        <Box w="100%">
            <Box sx={AppRoutesStyles.pageContainer}>
                <Breadcrumbs
                    breadcrumbItems={[
                        { name: 'Projects', path: '/projects' },
                        { name: data?.name, path: `/projects/${projectId}` },
                        { name: 'Workflow', path: `/projects/${projectId}/workflow` },
                        { name: currentIndex === 0 ? 'Data Objects' : 'Subject Data' },
                    ]}
                />
            </Box>
            <Outlet />
        </Box>
    );
}

export default ProjectWorkflowData;
