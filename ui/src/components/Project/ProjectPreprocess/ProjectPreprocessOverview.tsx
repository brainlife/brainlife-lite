import { Box, Card, CardBody, Skeleton, Stat, StatHelpText, StatLabel, StatNumber } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import useGetProject from '../../../hooks/useGetProject';
import ProjectPreprocessOverviewJobSummary from './ProjectPreprocessOverviewJobSummary';

function ProjectPreprocessOverview() {
    const { projectId } = useParams<{ projectId: string }>();
    const project = useGetProject(projectId);

    return (
        <Box display="flex" flexDirection="column">
            <Box display="flex" justifyContent="space-between" mb="4">
                <Card width="49%">
                    <CardBody>
                        <Stat>
                            <StatLabel>Subjects</StatLabel>
                            <StatNumber>23</StatNumber>
                            <StatHelpText>72 data objects (23.32 GB)</StatHelpText>
                        </Stat>
                    </CardBody>
                </Card>
                <Card width="49%">
                    <CardBody>
                        <Skeleton height="100px" />
                    </CardBody>
                </Card>
            </Box>
            <ProjectPreprocessOverviewJobSummary stats={project.data?.stats} />
        </Box>
    );
}

export default ProjectPreprocessOverview;
