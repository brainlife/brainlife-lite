import { datasetQueries } from '@/hooks/datasetQueries';
import { Box, CircularProgress, Link as MuiLink, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Bot, InfoIcon, ListIcon } from 'lucide-react';
import { MouseEvent, useMemo } from 'react';
import { Link, Outlet, matchPath, useLocation, useNavigate, useParams } from 'react-router-dom';
import ProcessingScope from './components/ProcessingScope';

function ProjectProcessing() {
    const { projectId } = useParams<{ projectId: string }>();
    const { pathname, search } = useLocation();
    const navigate = useNavigate();
    const { data: datasetCount, isLoading: getDatasetsIsLoading } = useQuery(datasetQueries.project.count(projectId));

    const selectedView = useMemo(() => {
        if (matchPath('/projects/:projectId/processing/pipeline', pathname)) return 'pipeline';
        if (matchPath('/projects/:projectId/processing/processes', pathname)) return 'processes';
        if (matchPath('/projects/:projectId/processing/processes/:processId/playground', pathname)) return 'processes';
        return 'summary';
    }, [pathname]);

    const handleSelectView = (_event: MouseEvent<HTMLElement>, value: string | null) => {
        if (!value) return;
        const nextPathname =
            value === 'summary' ? `/projects/${projectId}/processing` : `/projects/${projectId}/processing/${value}`;
        navigate({ pathname: nextPathname, search });
    };

    const isPipelineView = selectedView === 'pipeline';

    return (
        <Box sx={{ mb: isPipelineView ? 0 : 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 1, mb: 1 }}>
                <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={selectedView}
                    onChange={handleSelectView}
                    sx={{ '& .MuiToggleButton-root': { px: 2 }, mr: 2 }}
                >
                    <ToggleButton value="summary">
                        <InfoIcon style={{ marginRight: '0.5rem' }} />
                        Summary
                    </ToggleButton>
                    <ToggleButton value="pipeline">
                        <Bot style={{ marginRight: '0.5rem' }} />
                        Pipeline
                    </ToggleButton>
                    <ToggleButton value="processes">
                        <ListIcon style={{ marginRight: '0.5rem' }} />
                        Processes
                    </ToggleButton>
                </ToggleButtonGroup>
                <ProcessingScope />
            </Box>
            {getDatasetsIsLoading ? (
                <Box mt={2}>
                    <CircularProgress />
                </Box>
            ) : datasetCount?.count === 0 ? (
                <Box>
                    <Typography variant="body2" sx={{ margin: '1rem 0' }}>
                        No datasets have been added to the project yet. To get started,{' '}
                        <MuiLink
                            component={Link}
                            to={`/projects/${projectId}/data`}
                            underline="hover"
                            color="info"
                            sx={{ ':hover': { cursor: 'pointer' } }}
                        >
                            go to Data
                        </MuiLink>
                    </Typography>
                </Box>
            ) : (
                <Outlet />
            )}
        </Box>
    );
}

export default ProjectProcessing;
