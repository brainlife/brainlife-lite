import { Box, Card, CardBody, Skeleton } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import useGetProject from '../../../hooks/useGetProject';
import ProjectDataOverviewJobSummary from './ProjectDataOverviewJobSummary';

function ProjectDataOverview() {
    const { projectId } = useParams<{ projectId: string }>();
    const project = useGetProject(projectId);

    return (
        <Box display="flex" flexDirection="column">
            <ProjectDataOverviewJobSummary stats={project.data?.stats} />
            <Box display="flex" justifyContent="space-between" mt="4">
                <Card width="49%">
                    <CardBody>
                        <Skeleton height="100px" />
                    </CardBody>
                </Card>
                <Card width="49%">
                    <CardBody>
                        <Skeleton height="100px" />
                    </CardBody>
                </Card>
            </Box>
        </Box>
    );
}

export default ProjectDataOverview;
