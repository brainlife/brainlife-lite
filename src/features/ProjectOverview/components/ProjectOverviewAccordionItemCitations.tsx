import { AccordionButton, AccordionIcon, AccordionItem, AccordionPanel, Box, Heading, Text } from '@chakra-ui/react';
import '@features/ProjectOverview/ProjectOverview.styles.css';
import { forwardRef } from 'react';
import ProjectOverviewAccordionItemCitationsApps from '@features/ProjectOverview/components/ProjectOverviewAccordionItemCitationsApps';
import ProjectOverviewAccordionItemCitationsResources from '@features/ProjectOverview/components/ProjectOverviewAccordionItemCitationsResources';

const ProjectOverviewAccordionItemResourceUsage = forwardRef(function ProjectOverviewAccordionItemResourceUsage(
    _props: {
        projectGroupId: number | undefined;
    },
    ref: React.ForwardedRef<HTMLDivElement>
) {
    return (
        <AccordionItem ref={ref}>
            <AccordionButton className="accordion-button" py="4">
                <Box flexGrow={1}>
                    <Box display="flex" flexDirection="column" alignItems="start">
                        <Heading size="md" color="primary.500" textAlign="left">
                            Citations
                        </Heading>
                        <Text fontSize="sm" color="muted" textAlign="left">
                            The following were used to generate the data in this project. Please use the given citations
                            to cite the Apps/Resources used.
                        </Text>
                    </Box>
                </Box>
                <AccordionIcon />
            </AccordionButton>
            <AccordionPanel pb={8}>
                <Box>
                    <Box display="flex" justifyContent="space-between" mb="4">
                        <Box></Box>
                    </Box>
                    <Box mb="4">
                        <ProjectOverviewAccordionItemCitationsApps />
                    </Box>
                    <Box>
                        <ProjectOverviewAccordionItemCitationsResources />
                    </Box>
                </Box>
            </AccordionPanel>
        </AccordionItem>
    );
});

export default ProjectOverviewAccordionItemResourceUsage;
