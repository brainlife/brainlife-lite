import AppRoutesStyles from '@/AppRoutes.styles';
import { reviewConfigs } from '@/features/CompetitionReview/review';
import Breadcrumbs from '@/components/Breadcrumbs';
import ProjectPageSkeleton from '@/features/Project/components/ProjectPageSkeleton';
import { buildProcessesPath } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext.helpers';
import { projectQueries } from '@/hooks/projectQueries';
import useGetParticipantsByProjectId from '@/hooks/useGetParticipantsByProjectId';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import { usesS3Storage } from '@/utils/Project.helpers';
import { Box, Button, Tab, Tabs, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Pencil } from 'lucide-react';
import { SyntheticEvent, useMemo } from 'react';
import { matchPath, Outlet, Link as RouterLink, useLocation, useNavigate, useParams } from 'react-router-dom';

function ProjectPage() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading: projectIsLoading, isError } = useQuery(projectQueries.detail(projectId)); // preload project data for all child pages
    const { pathname } = useLocation();

    const navigate = useNavigate();
    const { isAdmin, isLoading: projectPrivilegesIsLoading, isMember, isGuest } = useProjectPrivileges(projectId);
    const hasCompetitionReview = !!reviewConfigs[projectId || ''] && (isAdmin || isMember || isGuest);
    const canAccess = !projectIsLoading && (isAdmin || isMember);
    // preload this so that when we access the project page, we can detect if the accordion should be default open or not
    // if canAccess = false, then isLoading will be false
    const { isLoading: participantsIsLoading } = useGetParticipantsByProjectId(projectId, canAccess);

    const selectedTab = useMemo(() => {
        if (matchPath({ path: '/projects/:projectId', end: true }, pathname)) return 0;
        if (matchPath('/projects/:projectId/data', pathname) || matchPath('/projects/:projectId/data/*', pathname))
            return 1;
        if (matchPath('/projects/:projectId/data-s3', pathname)) return 1;
        if (
            matchPath('/projects/:projectId/processing', pathname) ||
            matchPath('/projects/:projectId/processing/*', pathname)
        )
            return 2;
        if (matchPath('/projects/:projectId/analysis', pathname)) return 3;
        if (matchPath('/projects/:projectId/publications', pathname)) return 4;
        if (hasCompetitionReview && matchPath('/projects/:projectId/competition-review', pathname)) return 5;
        return 0;
    }, [pathname, hasCompetitionReview]);

    const isLeanProject = usesS3Storage(data) && data?.type === 'raw';

    const processInstanceId = matchPath('/projects/:projectId/processing/processes/:instanceId/editor', pathname)
        ?.params.instanceId;

    const breadcrumbs = useMemo(() => {
        let path = '';
        return pathname
            .split('/')
            .filter((segment) => segment !== '')
            .map((segment, index, arr) => {
                path = `${path}/${segment}`;
                if (segment === 'projects') {
                    return {
                        name: segment,
                        path: `/projects?scope=${isAdmin || isMember ? 'mine' : 'public'}`,
                    };
                }
                if (index > 0) {
                    const prevSegment = arr[index - 1];
                    if (prevSegment === 'projects') {
                        return {
                            name: data?.name,
                            path: path,
                        };
                    }
                }

                if (projectId && processInstanceId && segment === processInstanceId) {
                    return {
                        name: segment,
                        path: buildProcessesPath(projectId, {}, processInstanceId),
                    };
                }

                return {
                    name: segment,
                    path: path,
                };
            });
    }, [data, isAdmin, isMember, pathname, processInstanceId, projectId]);

    const handleSelectTab = (_event: SyntheticEvent, value: number) => {
        switch (value) {
            case 0:
                navigate(`/projects/${projectId}`);
                return;
            case 1:
                navigate(isLeanProject ? 'data-s3' : 'data');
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
            case 5:
                navigate('competition-review');
                return;
            default:
                throw new Error('No tab found');
        }
    };

    if (isError) {
        return (
            <Box style={{ width: '100%', paddingTop: '1rem' }} margin={AppRoutesStyles.margin}>
                <Typography color="error">There was an error. Please refresh the page.</Typography>
            </Box>
        );
    }

    // Technically this is not needed as this should be covered by the ProjectRouteGuard...but lets keep it here just in case.
    if (projectIsLoading || projectPrivilegesIsLoading || participantsIsLoading) {
        return (
            <Box margin={AppRoutesStyles.margin} style={{ paddingTop: '0.5rem' }}>
                <ProjectPageSkeleton />
            </Box>
        );
    }

    const breadcrumbsAndHeader = data ? (
        <>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                <Breadcrumbs breadcrumbs={breadcrumbs} accent="projects" />
                {isAdmin && (
                    <Button
                        component={RouterLink}
                        to={`/projects/${data._id}/settings`}
                        variant="contained"
                        disableElevation
                        size="small"
                        startIcon={<Pencil size={16} />}
                        sx={{ flexShrink: 0 }}
                    >
                        Edit
                    </Button>
                )}
            </Box>
        </>
    ) : null;

    if (isLeanProject) {
        return (
            <Box style={{ paddingTop: '0.5rem' }} margin={AppRoutesStyles.margin}>
                <Box>
                    {breadcrumbsAndHeader}
                    <Box sx={{ borderBottom: '1px solid #ccc', display: 'flex' }}>
                        <Tabs value={selectedTab} sx={{ minHeight: '20px' }} onChange={handleSelectTab}>
                            {[
                                { label: '1. Overview', value: 0 },
                                { label: '2. Data', value: 1 },
                                { label: '3. Processing', value: 2 },
                                { label: '4. Publications', value: 4 },
                                ...(hasCompetitionReview ? [{ label: 'Competition review', value: 5 }] : []),
                            ].map((tab) => (
                                <Tab
                                    key={tab.value}
                                    sx={{
                                        fontSize: '0.8rem',
                                        color: 'primary.main',
                                        padding: '6px 8px',
                                        minHeight: '0px',
                                    }}
                                    value={tab.value}
                                    label={tab.label}
                                />
                            ))}
                        </Tabs>
                    </Box>
                </Box>
                <Outlet />
            </Box>
        );
    }

    return (
        <Box style={{ paddingTop: '0.5rem' }} margin={AppRoutesStyles.margin}>
            <Box>
                {breadcrumbsAndHeader}
                <Box sx={{ borderBottom: '1px solid #ccc', display: 'flex' }}>
                    <Tabs value={selectedTab} onChange={handleSelectTab}>
                        {[
                            { label: '1. Overview', value: 0 },
                            { label: '2. Data', value: 1 },
                            { label: '3. Processing', value: 2 },
                            { label: '4. Analysis', value: 3 },
                            { label: '5. Publications', value: 4 },
                            ...(hasCompetitionReview ? [{ label: 'Competition review', value: 5 }] : []),
                        ].map((tab) => (
                            <Tab key={tab.value} value={tab.value} sx={{ color: 'primary.main' }} label={tab.label} />
                        ))}
                    </Tabs>
                </Box>
            </Box>
            <Outlet />
        </Box>
    );
}

export default ProjectPage;
