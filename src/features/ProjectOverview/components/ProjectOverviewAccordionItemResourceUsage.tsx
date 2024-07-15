import { AccordionButton, AccordionIcon, AccordionItem, AccordionPanel, Box, Heading, Text } from '@chakra-ui/react';
import { forwardRef } from 'react';
import '@features/ProjectOverview/components/ProjectOverview.styles.css';
import ProjectOverviewAccordionItemResourceUsageApps from '@features/ProjectOverview/components/ProjectOverviewAccordionItemResourceUsageApps';
import ProjectOverviewAccordionItemResourceUsageChart from '@features/ProjectOverview/components/ProjectOverviewAccordionItemResourceUsageChart';
import ProjectOverviewAccordionItemResourceUsageResources from '@features/ProjectOverview/components/ProjectOverviewAccordionItemResourceUsageResources';
import ProjectOverviewAccordionItemResourcesAvailable from '@features/ProjectOverview/components/ProjectOverviewAccordionItemResourcesAvailable';

const ProjectOverviewAccordionItemResourceUsage = forwardRef(function ProjectOverviewAccordionItemResourceUsage(
    {
        projectGroupId,
    }: {
        projectGroupId: number | undefined;
    },
    ref: React.ForwardedRef<HTMLDivElement>
) {
    return (
        <AccordionItem ref={ref}>
            <AccordionButton className="accordion-button">
                <Box flexGrow={1}>
                    <Heading size="md" color="primary" py={4} textAlign="left">
                        App & Resource Usage
                    </Heading>
                </Box>
                <AccordionIcon />
            </AccordionButton>
            <AccordionPanel py={4} mt="4">
                <Box>
                    <Heading color="primary.400" size="md" mb="1">
                        Resources:
                    </Heading>
                    <Box mb="4">
                        <Text fontSize="sm" color="muted" mb="4">
                            The following private resources will be used to run jobs submitted in this project.
                        </Text>
                        <ProjectOverviewAccordionItemResourcesAvailable projectGroupId={projectGroupId?.toString()} />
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
                <Box>
                    <Box display="flex" justifyContent="space-between" mb="4">
                        <Box>
                            <Heading color="primary.400" size="md" mb="1">
                                Apps & Citations:
                            </Heading>
                            <Text fontSize="sm" color="muted">
                                The following were used to generate the data in this project. Please use the given
                                citations to cite the Apps/Resources used.
                            </Text>
                        </Box>
                    </Box>
                    <Box mb="4">
                        <ProjectOverviewAccordionItemResourceUsageApps />
                    </Box>
                    <Box>
                        <ProjectOverviewAccordionItemResourceUsageResources />
                    </Box>
                </Box>
            </AccordionPanel>
        </AccordionItem>
    );
});

export default ProjectOverviewAccordionItemResourceUsage;
