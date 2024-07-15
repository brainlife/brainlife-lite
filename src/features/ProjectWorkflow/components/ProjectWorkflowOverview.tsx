import ProjectOverviewAccordionItemResourceUsageChart from '@/features/ProjectOverview/components/ProjectOverviewAccordionItemResourceUsageChart';
import useGetProjectById from '@/hooks/useGetProjectById';
import {
    Badge,
    Box,
    Card,
    CardBody,
    Heading,
    Skeleton,
    Stat,
    StatHelpText,
    StatLabel,
    StatNumber,
    Text,
} from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import ProjectOverviewAccordionItemResourcesAvailable from '@features/ProjectWorkflow/components/ProjectOverviewAccordionItemResourcesAvailable';

function ProjectWorkflowOverview() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);

    return (
        <Box display="flex" flexDirection="column" mb="10">
            <Box display="flex" justifyContent="space-between" mb="4" alignItems="center" flexDirection="column">
                <Box display="flex" w="100%" justifyContent="space-between" mb="4">
                    <Card w="49%" variant="outline">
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
                    <Card w="49%" variant="outline">
                        <CardBody>
                            <Skeleton h="80px" />
                        </CardBody>
                    </Card>
                </Box>
                <Card w="100%" variant="outline">
                    <CardBody>
                        <Box>
                            <Box>
                                <Heading color="primary.400" size="md" mb="1">
                                    Resources:
                                </Heading>
                                <Box mb="4">
                                    <Text fontSize="sm" color="muted" mb="4">
                                        The following private resources will be used to run jobs submitted in this
                                        project. // TO DO: add a feature here that lists all resources based on app, and
                                        checks if they are up or down
                                    </Text>
                                    <ProjectOverviewAccordionItemResourcesAvailable
                                        projectGroupId={data?.group_id?.toString()}
                                    />
                                </Box>
                            </Box>
                            <Box>
                                <Heading color="primary.400" size="md" mb="4">
                                    Resource usage overview:
                                </Heading>
                                <Box width="100%" mb="4">
                                    <ProjectOverviewAccordionItemResourceUsageChart />
                                </Box>
                            </Box>
                        </Box>
                    </CardBody>
                </Card>
            </Box>
            {/* <ProjectWorkflowOverviewJobSummary stats={project.data?.stats} /> */}
        </Box>
    );
}

export default ProjectWorkflowOverview;
