import { datasetQueries } from '@/hooks/datasetQueries';
import { Box, Link as MuiLink, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link, Outlet, useParams } from 'react-router-dom';

function ProjectProcessing() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: datasets, isLoading: getDatasetsIsLoading } = useQuery(
        datasetQueries.project.id(projectId, undefined)
    );

    if (getDatasetsIsLoading) {
        return (
            <Box mt={2}>
                <Skeleton height="20vh" style={{ transformOrigin: '0 0', transform: 'none', marginBottom: '2rem' }} />
                <Skeleton height="55vh" style={{ transformOrigin: '0 0', transform: 'none' }} />
            </Box>
        );
    }

    if (datasets?.datasets.length === 0) {
        return (
            <Typography sx={{ margin: '1rem 0' }}>
                No datasets have been added to the project yet. To get started, go to{' '}
                <MuiLink
                    component={Link}
                    to={`/projects/${projectId}/data`}
                    underline="hover"
                    color="info"
                    sx={{ ':hover': { cursor: 'pointer' } }}
                >
                    Data
                </MuiLink>
            </Typography>
        );
    }

    return <Outlet />;
}

export default ProjectProcessing;
