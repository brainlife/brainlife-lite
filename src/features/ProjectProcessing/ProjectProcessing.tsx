import { Typography, Link as MuiLink, Skeleton, Box } from '@mui/material';
import InitialPrompt from '../ProjectPipeline/components/InitialPrompt';
import { Link, Outlet, useParams } from 'react-router-dom';
import useGetProjectById from '@/hooks/useGetProjectById';
import useGetRulesForProject from '@/hooks/useGetRulesForProject';
import useGetDatasetsForProject from '@/hooks/useGetDatasetForProject';

function ProjectProcessing() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading } = useGetProjectById(projectId);
    const { data: rules, isLoading: getRulesIsLoading } = useGetRulesForProject(projectId);
    const { data: datasets } = useGetDatasetsForProject(projectId, undefined);

    if (isLoading || getRulesIsLoading) {
        return (
            <Box mt={2}>
                <Skeleton height="20vh" style={{ transformOrigin: '0 0', transform: 'none', marginBottom: '2rem' }} />
                <Skeleton height="55vh" style={{ transformOrigin: '0 0', transform: 'none' }} />
            </Box>
        );
    }

    const numPipelines = data?.pipelines?.playgroundConfig?.playgrounds.length ?? 0;
    const numRules = rules?.length;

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
                .
            </Typography>
        );
    }

    if (numRules === 0 && numPipelines === 0) {
        return <InitialPrompt />;
    }

    return <Outlet />;
}

export default ProjectProcessing;
