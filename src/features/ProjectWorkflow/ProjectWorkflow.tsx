import Breadcrumbs from '@/components/Breadcrumbs';
import useGetProjectById from '@/hooks/useGetProjectById';
import { Box, Card, CardBody, Heading, Text } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import ProjectOverviewAccordionItemResourceUsageChart from '../ProjectOverview/components/ProjectOverviewAccordionItemResourceUsageChart';
import DatasetsSummary from './components/DatasetsSummary';
import ProjectOverviewAccordionItemResourcesAvailable from './components/ProjectOverviewAccordionItemResourcesAvailable';
import ResourceStatusSummary from './components/ResourceStatusSummary';
import ProjectWorkflowOverviewJobSummary from './components/ProjectWorkflowOverviewJobSummary';

function ProjectWorkflow() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);

    return (
        <Box>
            <Breadcrumbs
                mb="2"
                breadcrumbItems={[
                    { name: 'Projects', path: '/projects', isActive: false },
                    { name: data?.name || '', path: `/projects/${projectId}`, isActive: false },
                    { name: 'Workflow', isActive: true },
                ]}
            />
            <Box>
                <Box mb="4" display="flex" flexDirection="column">
                    <Heading size="md" color="primary">
                        Workflow Overview
                    </Heading>
                    <Text color="muted" fontSize="sm">
                        Your workflow at a glance. Use this view to monitor the data objects, resources, and pipelines
                        involved in your project.
                    </Text>
                </Box>
            </Box>

            <Box display="flex" flexDirection="column">
                <Box display="flex" justifyContent="space-between" mb="4" alignItems="center" flexDirection="column">
                    <Box h="250px" display="flex" w="100%" justifyContent="space-between" mb="4">
                        <Card w="32%">
                            <CardBody p="4" py="2">
                                <DatasetsSummary />
                            </CardBody>
                        </Card>
                        <Card w="32%">
                            <CardBody p="4" py="2">
                                <ResourceStatusSummary />
                            </CardBody>
                        </Card>
                        <Card w="32%">
                            <CardBody p="4" py="2">
                                <Heading size="xs" mb="2" textAlign="center">
                                    Jobs Summary
                                </Heading>
                                <ProjectWorkflowOverviewJobSummary stats={data?.stats} />
                            </CardBody>
                        </Card>
                    </Box>
                    <Card w="100%">
                        <CardBody>
                            <Box>
                                <Heading size="xs" mb="2">
                                    Jobs
                                </Heading>
                                <Box w="100%" h="calc(100vh - 250px - 210px)" display="flex">
                                    <Box w="280px" bgColor="gray.50" h="100%">
                                        add jobs here (output from pipeline)
                                    </Box>
                                    <Box bgColor="gray.300" flexGrow="1">
                                        Put chart view here
                                    </Box>
                                </Box>
                                {/* <Box>
                                    <Heading color="primary.400" size="md" mb="1">
                                        Resources:
                                    </Heading>
                                    <Box mb="4">
                                        <Text fontSize="sm" color="muted" mb="4">
                                            The following private resources will be used to run jobs submitted in this
                                            project. // TO DO: add a feature here that lists all resources based on app,
                                            and checks if they are up or down
                                        </Text>
                                        <ProjectOverviewAccordionItemResourcesAvailable
                                            projectGroupId={data?.group_id?.toString()}
                                        />
                                    </Box>
                                </Box> */}
                                {/* <Box>
                                    <Heading color="primary.400" size="md" mb="4">
                                        Resource usage overview:
                                    </Heading>
                                    <Box width="100%" mb="4">
                                        <ProjectOverviewAccordionItemResourceUsageChart />
                                    </Box>
                                </Box> */}
                            </Box>
                        </CardBody>
                    </Card>
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectWorkflow;
