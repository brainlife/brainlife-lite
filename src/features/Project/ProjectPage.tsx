import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import { datasetQueries } from '@/hooks/datasetQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import useGetParticipantsByProjectId from '@/hooks/useGetParticipantsByProjectId';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import { usesS3Storage } from '@/utils/Project.helpers';
import { Box, Skeleton, Tab, Tabs, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Bot, Cog, Shapes } from 'lucide-react';
import { SyntheticEvent, useMemo } from 'react';
import { matchPath, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';

function ProjectPage() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading: projectIsLoading, isError } = useQuery(projectQueries.detail(projectId)); // preload project data for all child pages
    const { pathname } = useLocation();

    const { data: rules } = useQuery(ruleQueries.projects.id(projectId));
    const { data: datasets } = useQuery(datasetQueries.project.id(projectId, undefined));

    const numRules = rules?.length ?? 0;
    const numDatasets = datasets?.datasets.length ?? 0;
    const numPlaygrounds = data?.pipelines?.playgroundConfig?.playgrounds?.length ?? 0;

    const navigate = useNavigate();
    const { isAdmin, isLoading: projectPrivilegesIsLoading, isMember } = useProjectPrivileges(projectId);
    const canAccess = !projectIsLoading && (isAdmin || isMember);
    // preload this so that when we access the project page, we can detect if the accordion should be default open or not
    // if canAccess = false, then isLoading will be false
    const { isLoading: participantsIsLoading } = useGetParticipantsByProjectId(projectId, canAccess);

    const selectedTab = useMemo(() => {
        if (matchPath('/projects/:projectId/overview', pathname)) return 0;
        if (matchPath('/projects/:projectId/data', pathname)) return 1;
        if (matchPath('/projects/:projectId/data-s3', pathname)) return 1;
        if (matchPath('/projects/:projectId/processing/*', pathname)) return 2;
        if (matchPath('/projects/:projectId/analysis', pathname)) return 3;
        if (matchPath('/projects/:projectId/publications', pathname)) return 4;
        return 0;
    }, [pathname]);

    const isPublicationDetailPage = useMemo(
        () => !!matchPath('/projects/:projectId/publications/:publicationId', pathname),
        [pathname]
    );

    const pageMargin = isPublicationDetailPage ? 0 : AppRoutesStyles.margin;
    const pagePaddingTop = isPublicationDetailPage ? '0' : '0.5rem';

    const isLeanProject = usesS3Storage(data) && data?.type === 'raw';

    const breadcrumbs = useMemo(() => {
        let path = '';
        return pathname
            .split('/')
            .filter((segment) => segment !== '')
            .map((segment, index, arr) => {
                path = `${path}/${segment}`;
                if (index > 0) {
                    const prevSegment = arr[index - 1];
                    if (prevSegment === 'projects') {
                        return {
                            name: data?.name,
                            path: path,
                        };
                    } else if (prevSegment === 'playgrounds') {
                        const foundPlayground = data?.pipelines?.playgroundConfig?.playgrounds.find(
                            (playground) => playground._id === segment
                        );

                        return {
                            name: foundPlayground?.name ?? segment,
                            path: path,
                        };
                    }
                }

                return {
                    name: segment,
                    path: path,
                };
            });
    }, [data, pathname]);

    const handleSelectTab = (_event: SyntheticEvent, value: number) => {
        switch (value) {
            case 0:
                navigate('overview');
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
            default:
                throw new Error('No tab found');
        }
    };

    const selectedProcessingTab = useMemo(() => {
        if (matchPath('/projects/:projectId/processing/playgrounds/*', pathname)) return 0;
        if (matchPath('/projects/:projectId/processing/pipeline', pathname)) return 1;
        if (matchPath('/projects/:projectId/processing/processes', pathname)) return 2;
        return -1;
    }, [pathname]);

    const handleSelectProcessingTab = (_event: SyntheticEvent, value: number) => {
        switch (value) {
            case 0:
                navigate('processing/playgrounds');
                return;
            case 1:
                navigate('processing/pipeline');
                return;
            case 2:
                navigate('processing/processes');
                return;
            default:
                throw new Error('No tab found');
        }
    };

    if (isError) {
        return (
            <Box style={{ width: '100%', paddingTop: '1rem' }} margin={pageMargin}>
                <Typography color="error">There was an error. Please refresh the page.</Typography>
            </Box>
        );
    }

    if (projectIsLoading || projectPrivilegesIsLoading || participantsIsLoading) {
        return (
            <Box margin={pageMargin} style={{ paddingTop: pagePaddingTop }}>
                <Skeleton height="20px" />
                <Skeleton height="40px" />
                <Box style={{ display: 'flex' }}>
                    <Skeleton style={{ marginRight: '1rem' }} height="40px" width="140px" />
                    <Skeleton style={{ marginRight: '1rem' }} height="40px" width="140px" />
                    <Skeleton style={{ marginRight: '1rem' }} height="40px" width="140px" />
                    <Skeleton style={{ marginRight: '1rem' }} height="40px" width="140px" />
                    <Skeleton style={{ marginRight: '1rem' }} height="40px" width="140px" />
                </Box>
                <Skeleton
                    height="75vh"
                    width="100%"
                    sx={{ transformOrigin: '0 0', transform: 'none', marginTop: '1rem' }}
                />
            </Box>
        );
    }

    if (isLeanProject) {
        return (
            <Box style={{ paddingTop: pagePaddingTop }} margin={pageMargin}>
                {!isPublicationDetailPage && (
                    <>
                        <Box>
                            <Breadcrumbs breadcrumbs={breadcrumbs} />
                            <Typography color="primary.main" variant="h6" className="line-clamp-1" fontWeight="bold">
                                {data?.name}
                            </Typography>
                            <Typography
                                color="text.secondary"
                                variant="body2"
                                className="line-clamp-1"
                                fontWeight="bold"
                                gutterBottom
                            >
                                {data?.desc}
                            </Typography>
                        </Box>
                        <Box sx={{ borderBottom: '1px solid #ccc', display: 'flex' }}>
                            <Tabs value={selectedTab} sx={{ minHeight: '20px' }} onChange={handleSelectTab}>
                                {[
                                    { label: '1. Overview', value: 0 },
                                    { label: '2. Data', value: 1 },
                                    { label: '3. Publications', value: 4 },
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
                    </>
                )}
                <Outlet />
            </Box>
        );
    }

    return (
        <Box style={{ paddingTop: pagePaddingTop }} margin={pageMargin}>
            {!isPublicationDetailPage && (
                <Box>
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                    <Typography color="primary.main" variant="h6" className="line-clamp-1" fontWeight="bold">
                        {data?.name}
                    </Typography>
                    <Typography
                        color="text.secondary"
                        variant="body2"
                        className="line-clamp-1"
                        fontWeight="bold"
                        gutterBottom
                    >
                        {data?.desc}
                    </Typography>
                    <Box sx={{ borderBottom: '1px solid #ccc', display: 'flex' }}>
                        <Tabs value={selectedTab} sx={{ minHeight: '20px' }} onChange={handleSelectTab}>
                            {[
                                { label: '1. Overview', value: 0 },
                                { label: '2. Data', value: 1 },
                                { label: '3. Processing', value: 2 },
                                { label: '4. Analysis', value: 3 },
                                { label: '5. Publications', value: 4 },
                            ].map((tab) => (
                                <Tab
                                    key={tab.value}
                                    sx={{
                                        fontSize: '0.8rem',
                                        color: 'primary.main',
                                        padding: '6px 8px',
                                        minHeight: '0px',
                                    }}
                                    label={tab.label}
                                />
                            ))}
                        </Tabs>
                        {/* If processing and it least one rule/playground has been initialized, show this tab */}
                        {selectedTab === 2 &&
                            selectedProcessingTab >= 0 &&
                            numDatasets > 0 &&
                            (numRules > 0 || numPlaygrounds > 0) && (
                                <Box style={{ marginLeft: 'auto' }}>
                                    <Tabs
                                        sx={{ minHeight: '20px' }}
                                        onChange={handleSelectProcessingTab}
                                        value={selectedProcessingTab}
                                        variant="standard"
                                    >
                                        {[
                                            <Typography sx={{ display: 'flex', alignItems: 'center' }} variant="body2">
                                                <Shapes size={18} style={{ marginRight: '8px' }} />
                                                Playgrounds
                                            </Typography>,
                                            <Typography sx={{ display: 'flex', alignItems: 'center' }} variant="body2">
                                                <Bot size={18} style={{ marginRight: '8px' }} />
                                                Automations
                                            </Typography>,
                                            <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }}>
                                                <Cog size={18} style={{ marginRight: '8px' }} />
                                                Processes
                                            </Typography>,
                                        ].map((tab, index) => (
                                            <Tab
                                                key={index}
                                                sx={{
                                                    padding: '6px 8px',
                                                    minHeight: '0px',
                                                    borderTopLeftRadius: '4px',
                                                    borderTopRightRadius: '4px',
                                                    color:
                                                        selectedProcessingTab === index
                                                            ? 'white !important'
                                                            : 'primary.main',
                                                    backgroundColor:
                                                        selectedProcessingTab === index ? 'primary.main' : 'white',
                                                }}
                                                label={tab}
                                            />
                                        ))}
                                    </Tabs>
                                </Box>
                            )}
                    </Box>
                </Box>
            )}
            <Outlet />
        </Box>
    );
}

export default ProjectPage;
