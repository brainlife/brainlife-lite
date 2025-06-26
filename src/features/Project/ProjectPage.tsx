import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import useGetParticipantsByProjectId from '@/hooks/useGetParticipantsByProjectId';
import useGetProjectById from '@/hooks/useGetProjectById';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import { Box, Skeleton, Tab, Tabs, Typography } from '@mui/material';
import { SyntheticEvent, useMemo } from 'react';
import { matchPath, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';

const MarginAsList = [
    AppRoutesStyles.margin.base,
    AppRoutesStyles.margin.md,
    AppRoutesStyles.margin.lg,
    AppRoutesStyles.margin.xl,
];

function ProjectPage() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading: projectIsLoading, isError } = useGetProjectById(projectId); // preload project data for all child pages
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { isAdmin, isLoading: projectPrivilegesIsLoading, isMember } = useProjectPrivileges(projectId);
    const canAccess = !projectIsLoading && (isAdmin || isMember);
    // preload this so that when we access the project page, we can detect if the accordion should be default open or not
    // if canAccess = false, then isLoading will be false
    const { isLoading: participantsIsLoading } = useGetParticipantsByProjectId(projectId, canAccess);

    const selectedTab = useMemo(() => {
        if (matchPath('/projects/:projectId/overview', pathname)) return 0;
        if (matchPath('/projects/:projectId/data', pathname)) return 1;
        if (matchPath('/projects/:projectId/processing', pathname)) return 2;
        if (matchPath('/projects/:projectId/analysis', pathname)) return 3;
        if (matchPath('/projects/:projectId/publications', pathname)) return 4;
        return -1;
    }, [pathname]);

    const handleSelectTab = (_event: SyntheticEvent, value: number) => {
        switch (value) {
            case 0:
                navigate('overview');
                return;
            case 1:
                navigate('data');
                return;
            case 2:
                navigate('processing');
                return;
            case 3:
                navigate('analysis');
                return;
            case 4:
                navigate('publications');
                return;
            default:
                throw new Error('No tab found');
        }
    };

    if (projectIsLoading || projectPrivilegesIsLoading || participantsIsLoading) {
        return (
            <Box margin={MarginAsList} style={{ paddingTop: '0.5rem' }}>
                <Skeleton height="20px" />
                <Skeleton height="40px" />
                <Box style={{ display: 'flex' }}>
                    <Skeleton style={{ marginRight: '1rem' }} height="40px" width="140px" />
                    <Skeleton style={{ marginRight: '1rem' }} height="40px" width="140px" />
                    <Skeleton style={{ marginRight: '1rem' }} height="40px" width="140px" />
                    <Skeleton style={{ marginRight: '1rem' }} height="40px" width="140px" />
                    <Skeleton style={{ marginRight: '1rem' }} height="40px" width="140px" />
                </Box>
                <Box style={{ display: 'flex', marginTop: '1rem' }}>
                    <Skeleton style={{ marginRight: '8px' }} height="20px" width="100px" variant="rounded" />
                    <Skeleton style={{ marginRight: '8px' }} height="20px" width="100px" variant="rounded" />
                    <Skeleton style={{ marginRight: '8px' }} height="20px" width="100px" variant="rounded" />
                </Box>
                <Box style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
                    <Box style={{ width: '70%' }}>
                        <Skeleton height="12vh" width="100%" sx={{ transformOrigin: '0 0' }} />
                        <Skeleton height="12vh" width="100%" sx={{ transformOrigin: '0 0' }} />
                        <Skeleton height="12vh" width="100%" sx={{ transformOrigin: '0 0' }} />
                        <Skeleton height="12vh" width="100%" sx={{ transformOrigin: '0 0' }} />
                        <Skeleton height="12vh" width="100%" sx={{ transformOrigin: '0 0' }} />
                    </Box>
                    <Box style={{ width: '25%' }}>
                        <Skeleton height="80vh" width="100%" sx={{ transformOrigin: '0 0' }} />
                    </Box>
                </Box>
            </Box>
        );
    }

    if (isError) {
        return (
            <Box style={{ width: '100%', paddingTop: '1rem' }} margin={MarginAsList}>
                <Typography color="error">There was an error. Please refresh the page.</Typography>
            </Box>
        );
    }

    return (
        <Box style={{ paddingTop: '0.5rem' }} margin={MarginAsList}>
            <Box>
                <Box>
                    <Breadcrumbs breadcrumbs={[{ name: 'Projects', path: '/projects' }, { name: data?.name }]} />
                    <Typography color="primary.main" variant="h6" mb={1} className="line-clamp-1" fontWeight="bold">
                        {data?.name}
                    </Typography>
                </Box>
                <Tabs
                    value={selectedTab}
                    sx={{ borderBottom: '1px solid #ccc', minHeight: '20px', marginBottom: '8px' }}
                    onChange={handleSelectTab}
                >
                    <Tab
                        sx={{
                            fontSize: '0.8rem',
                            color: 'primary.main',
                            padding: '0px 12px 8px 12px',
                            minHeight: '0px',
                        }}
                        label="1. Overview"
                    />
                    <Tab
                        sx={{
                            fontSize: '0.8rem',
                            color: 'primary.main',
                            padding: '0px 12px 8px 12px',
                            minHeight: '0px',
                        }}
                        label="2. Data"
                    />
                    <Tab
                        sx={{
                            fontSize: '0.8rem',
                            color: 'primary.main',
                            padding: '0px 12px 8px 12px',
                            minHeight: '0px',
                        }}
                        label="3. Processing"
                    />
                    <Tab
                        sx={{
                            fontSize: '0.8rem',
                            color: 'primary.main',
                            padding: '0px 12px 8px 12px',
                            minHeight: '0px',
                        }}
                        label="4. Analysis"
                    />
                    <Tab
                        sx={{
                            fontSize: '0.8rem',
                            color: 'primary.main',
                            padding: '0px 12px 8px 12px',
                            minHeight: '0px',
                        }}
                        label="5. Publication"
                    />
                </Tabs>
            </Box>
            <Outlet />
        </Box>
    );
}

export default ProjectPage;
