import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import useGetDatasetsForProject from '@/hooks/useGetDatasetForProject';
import useGetParticipantsByProjectId from '@/hooks/useGetParticipantsByProjectId';
import useGetProjectById from '@/hooks/useGetProjectById';
import useGetRulesForProject from '@/hooks/useGetRulesForProject';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import { Box, Skeleton, Tab, Tabs, Typography } from '@mui/material';
import { Bot, Shapes } from 'lucide-react';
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

    const { data: rules } = useGetRulesForProject(projectId);
    const { data: datasets } = useGetDatasetsForProject(projectId, undefined);

    const numPipelines = data?.pipelines?.playgroundConfig?.playgrounds.length ?? 0;
    const numRules = rules?.length ?? 0;
    const numDatasets = datasets?.datasets.length ?? 0;

    const navigate = useNavigate();
    const { isAdmin, isLoading: projectPrivilegesIsLoading, isMember } = useProjectPrivileges(projectId);
    const canAccess = !projectIsLoading && (isAdmin || isMember);
    // preload this so that when we access the project page, we can detect if the accordion should be default open or not
    // if canAccess = false, then isLoading will be false
    const { isLoading: participantsIsLoading } = useGetParticipantsByProjectId(projectId, canAccess);

    const selectedTab = useMemo(() => {
        if (matchPath('/projects/:projectId/overview', pathname)) return 0;
        if (matchPath('/projects/:projectId/data', pathname)) return 1;
        if (matchPath('/projects/:projectId/processing/*', pathname)) return 2;
        if (matchPath('/projects/:projectId/analysis', pathname)) return 3;
        if (matchPath('/projects/:projectId/publications', pathname)) return 4;
        return 0;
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

    const selectedProcessingTab = useMemo(() => {
        if (matchPath('/projects/:projectId/processing/playgrounds', pathname)) return 0;
        if (matchPath('/projects/:projectId/processing/pipeline', pathname)) return 1;
        if (matchPath('/projects/:projectId/processing/jobs', pathname)) return 2;
        return 1;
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
                navigate('processing/jobs');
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
                <Skeleton
                    height="75vh"
                    width="100%"
                    sx={{ transformOrigin: '0 0', transform: 'none', marginTop: '1rem' }}
                />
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
                    <Typography color="primary.main" variant="h6" className="line-clamp-1" fontWeight="bold">
                        {data?.name}
                    </Typography>
                </Box>
                <Box sx={{ borderBottom: '1px solid #ccc', display: 'flex' }}>
                    <Tabs value={selectedTab} sx={{ minHeight: '20px' }} onChange={handleSelectTab}>
                        <Tab
                            sx={{
                                fontSize: '0.8rem',
                                color: 'primary.main',
                                padding: '6px 8px',
                                minHeight: '0px',
                            }}
                            label="1. Overview"
                        />
                        <Tab
                            sx={{
                                fontSize: '0.8rem',
                                color: 'primary.main',
                                padding: '6px 8px',
                                minHeight: '0px',
                            }}
                            label="2. Data"
                        />
                        <Tab
                            sx={{
                                fontSize: '0.8rem',
                                color: 'primary.main',
                                padding: '6px 8px',
                                minHeight: '0px',
                            }}
                            label="3. Processing"
                        />
                        <Tab
                            sx={{
                                fontSize: '0.8rem',
                                color: 'primary.main',
                                padding: '6px 8px',
                                minHeight: '0px',
                            }}
                            label="4. Analysis"
                        />
                        <Tab
                            sx={{
                                fontSize: '0.8rem',
                                color: 'primary.main',
                                padding: '6px 8px',
                                minHeight: '0px',
                            }}
                            label="5. Publications"
                        />
                    </Tabs>
                    {/* If processing, show this tab */}
                    {selectedTab === 2 && numDatasets > 0 && numRules > 0 && numPipelines > 0 && (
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
                                        Pipeline
                                    </Typography>,
                                    'Jobs',
                                ].map((tab, index) => (
                                    <Tab
                                        sx={{
                                            padding: '6px 8px',
                                            minHeight: '0px',
                                            borderTopLeftRadius: '4px',
                                            borderTopRightRadius: '4px',
                                            color:
                                                selectedProcessingTab === index ? 'white !important' : 'primary.main',
                                            backgroundColor: selectedProcessingTab === index ? 'primary.main' : 'white',
                                        }}
                                        label={tab}
                                    />
                                ))}
                            </Tabs>
                        </Box>
                    )}
                </Box>
            </Box>
            <Outlet />
        </Box>
    );
}

export default ProjectPage;
