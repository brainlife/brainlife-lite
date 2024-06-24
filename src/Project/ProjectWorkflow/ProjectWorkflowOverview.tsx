import { Badge, Box, Card, CardBody, Skeleton, Stat, StatHelpText, StatLabel, StatNumber } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import useGetPublicProjects from '../../hooks/useGetPublicProject';
import ProjectWorkflowOverviewJobSummary from './ProjectWorkflowOverviewJobSummary';

function ProjectWorkflowOverview() {
    const { projectId } = useParams<{ projectId: string }>();
    const project = useGetPublicProjects(projectId);

    return (
        <Box display="flex" flexDirection="column">
            <Box display="flex" justifyContent="space-between" mb="4" alignItems="center">
                <Card width="49%">
                    <CardBody>
                        <Stat size="md">
                            <StatLabel>Subjects</StatLabel>
                            <StatNumber>23</StatNumber>
                            <StatHelpText>
                                <Badge p="1" colorScheme="primary" mr="1">
                                    72 data objects (23.32 GB)
                                </Badge>
                                <Badge p="1" colorScheme="blue">
                                    123 CPU hours
                                </Badge>
                            </StatHelpText>
                        </Stat>
                    </CardBody>
                </Card>
                <Card width="49%">
                    <CardBody>
                        <Skeleton height="100px" />
                    </CardBody>
                </Card>
            </Box>
            <ProjectWorkflowOverviewJobSummary stats={project.data?.stats} />
        </Box>
    );
}

export default ProjectWorkflowOverview;
