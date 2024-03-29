import { AccordionItem, AccordionButton, AccordionIcon, AccordionPanel, Box, Heading, Text } from '@chakra-ui/react';
import './ProjectOverview.styles.css';

function ProjectOverviewAccordionItemReadMe() {
    return (
        <AccordionItem>
            <AccordionButton className="accordion-button">
                <Box flexGrow={1}>
                    <Heading size="md" color="primary" py={4} textAlign="left">
                        ReadMe (3)
                    </Heading>
                </Box>
                <AccordionIcon />
            </AccordionButton>
            <AccordionPanel pb={4}>
                <Box mb={4}>
                    <Text color="warning" fontSize="sm">
                        No README entered
                    </Text>
                </Box>
            </AccordionPanel>
        </AccordionItem>
    );
}

export default ProjectOverviewAccordionItemReadMe;
