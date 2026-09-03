import {
    ProjectProcessingNavigationProvider,
    useProjectProcessingNavigation,
} from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import { datasetQueries } from '@/hooks/datasetQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { usesS3Storage } from '@/utils/Project.helpers';
import { Box, CircularProgress, Link as MuiLink, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Bot, InfoIcon, ListIcon } from 'lucide-react';
import { MouseEvent } from 'react';
import { Link, Outlet, useParams } from 'react-router-dom';

function ProjectProcessingContent() {
    const { projectId } = useParams<{ projectId: string }>();
    const { currentView, goToSummary, goToPipeline, goToProcesses } = useProjectProcessingNavigation();
    const { data: datasetCount, isLoading: getDatasetsIsLoading } = useQuery(datasetQueries.project.count(projectId));
    const { data: project } = useQuery(projectQueries.detail(projectId));

    const handleSelectView = (_event: MouseEvent<HTMLElement>, value: string | null) => {
        if (!value || (value !== 'summary' && value !== 'pipeline' && value !== 'processes')) return;
        if (value === 'summary') {
            goToSummary();
        } else if (value === 'pipeline') {
            goToPipeline();
        } else {
            goToProcesses();
        }
    };

    const noBottomMargin = currentView === 'pipeline' || currentView === 'processes';

    return (
        <Box sx={{ mb: noBottomMargin ? 0 : 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 1, mb: 1 }}>
                <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={currentView}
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
                            to={`/projects/${projectId}/${usesS3Storage(project) && project?.type === 'raw' ? 'data-s3' : 'data'}`}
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

function ProjectProcessing() {
    return (
        <ProjectProcessingNavigationProvider>
            <ProjectProcessingContent />
        </ProjectProcessingNavigationProvider>
    );
}

export default ProjectProcessing;
