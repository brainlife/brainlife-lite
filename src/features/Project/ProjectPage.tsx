import { useAuth } from '@/app/AuthContext';
import Page from '@/ui/Layout/Page';
import Breadcrumbs from '@/ui/Breadcrumbs';
import ProjectOrganizationTrail from './components/ProjectOrganizationTrail';
import ProjectPageSkeleton from '@/features/Project/components/ProjectPageSkeleton';
import { buildProcessesPath } from '@/app/ProjectProcessingNavigationContext.helpers';
import { projectQueries } from '@/domains/project/projectQueries';
import useGetParticipantsByProjectId from '@/domains/project/useGetParticipantsByProjectId';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import { usesS3Storage } from '@/domains/project/Project.helpers';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Settings } from '@mui/icons-material';
import { useMemo } from 'react';
import { matchPath, Outlet, Link as RouterLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import Tabs from '@/ui/Tabs';

function ProjectPage({ hasCompetitionReview }: { hasCompetitionReview: boolean }) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading: projectIsLoading, isError } = useQuery(projectQueries.detail(projectId)); // preload project data for all child pages
    const { pathname } = useLocation();

    const navigate = useNavigate();
    const { auth } = useAuth();
    const {
        isAdmin,
        isLoading: projectPrivilegesIsLoading,
        isMember,
        isGuest,
    } = useProjectPrivileges(projectId, auth.payload.sub?.toString());
    const showCompetitionReviewTab = hasCompetitionReview && (isAdmin || isMember || isGuest);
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
        if (showCompetitionReviewTab && matchPath('/projects/:projectId/competition-review', pathname)) return 5;
        return 0;
    }, [pathname, showCompetitionReviewTab]);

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

    const handleSelectTab = (value: number) => {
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
            <Page>
                <Typography color="error">There was an error. Please refresh the page.</Typography>
            </Page>
        );
    }

    // Technically this is not needed as this should be covered by the ProjectRouteGuard...but lets keep it here just in case.
    if (projectIsLoading || projectPrivilegesIsLoading || participantsIsLoading) {
        return (
            <Page>
                <ProjectPageSkeleton />
            </Page>
        );
    }

    const breadcrumbsAndHeader = data ? (
        <>
            <ProjectOrganizationTrail project={data} />
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Breadcrumbs breadcrumbs={breadcrumbs} />
                {isAdmin && (
                    <Button
                        component={RouterLink}
                        to={`/projects/${data._id}/settings`}
                        variant="contained"
                        size="medium"
                        startIcon={<Settings />}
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
            <Page>
                <Box>
                    {breadcrumbsAndHeader}
                    <Box sx={{ borderBottom: '1px solid #ccc', display: 'flex' }}>
                        <Tabs
                            tabs={[
                                { label: '1. Overview', value: 0 },
                                { label: '2. Data', value: 1 },
                                { label: '3. Processing', value: 2 },
                                { label: '4. Analysis', value: 3 },
                                { label: '5. Publications', value: 4 },
                                ...(showCompetitionReviewTab ? [{ label: 'Competition review', value: 5 }] : []),
                            ]}
                            value={selectedTab}
                            onChange={handleSelectTab}
                        />
                    </Box>
                </Box>
                <Outlet />
            </Page>
        );
    }

    return (
        <Page sx={{ paddingBottom: '0 !important' }}>
            <Stack gap={1}>
                {breadcrumbsAndHeader}
                <Tabs
                    tabs={[
                        { label: '1. Overview', value: 0 },
                        { label: '2. Data', value: 1 },
                        { label: '3. Processing', value: 2 },
                        { label: '4. Analysis', value: 3 },
                        { label: '5. Publications', value: 4 },
                        ...(showCompetitionReviewTab ? [{ label: 'Competition review', value: 5 }] : []),
                    ]}
                    value={selectedTab}
                    onChange={handleSelectTab}
                />
                <Outlet />
            </Stack>
        </Page>
    );
}

export default ProjectPage;
