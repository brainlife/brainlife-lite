import Tabs from '@/components/Tabs';
import {
    ProjectProcessingNavigationProvider,
    type ProcessingView,
} from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/useProjectProcessingNavigation';
import { datasetQueries } from '@/hooks/datasetQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { usesS3Storage } from '@/utils/Project.helpers';
import { Box, CircularProgress, Link as MuiLink, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Bot, InfoIcon } from 'lucide-react';
import ProcessesListIcon from '@/components/ProcessesListIcon';
import { ReactNode } from 'react';
import { Link, Outlet, useParams } from 'react-router-dom';

const processingViewTabs: { label: ReactNode; value: ProcessingView }[] = [
    {
        label: (
            <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                <InfoIcon size={12} />
                Summary
            </Box>
        ),
        value: 'summary',
    },
    {
        label: (
            <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                <ProcessesListIcon size={12} />
                Processes
            </Box>
        ),
        value: 'processes',
    },
    {
        label: (
            <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                <Bot size={12} />
                Pipeline
            </Box>
        ),
        value: 'pipeline',
    },
];

function ProjectProcessingContent() {
    const { projectId } = useParams<{ projectId: string }>();
    const { currentView, goToSummary, goToPipeline, goToProcesses } = useProjectProcessingNavigation();
    const { data: datasetCount, isLoading: getDatasetsIsLoading } = useQuery(datasetQueries.project.count(projectId));
    const { data: project } = useQuery(projectQueries.detail(projectId));

    const handleSelectView = (value: ProcessingView) => {
        if (value === 'summary') {
            goToSummary();
        } else if (value === 'pipeline') {
            goToPipeline();
        } else {
            goToProcesses();
        }
    };

    const dataPath = `/projects/${projectId}/${usesS3Storage(project) && project?.type === 'raw' ? 'data-s3' : 'data'}`;

    return (
        <Stack spacing={2}>
            <Tabs variant="dense" tabs={processingViewTabs} value={currentView} onChange={handleSelectView} />
            {getDatasetsIsLoading ? (
                <CircularProgress />
            ) : datasetCount?.count === 0 ? (
                <Typography variant="body2" color="text.secondary">
                    No datasets have been added to the project yet. To get started,{' '}
                    <MuiLink component={Link} to={dataPath} underline="hover">
                        go to Data
                    </MuiLink>
                </Typography>
            ) : (
                <Outlet />
            )}
        </Stack>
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
