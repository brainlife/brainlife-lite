import { AccordionItem, AccordionButton, AccordionIcon, AccordionPanel, Box, Heading, Text } from '@chakra-ui/react';
import './ProjectOverview.styles.css';
import { forwardRef } from 'react';

const ProjectOverviewAccordionItemReadMe = forwardRef(function ProjectOverviewAccordionItemReadMe(
    props,
    ref: React.ForwardedRef<HTMLDivElement>
) {
    return (
        <AccordionItem ref={ref}>
            <AccordionButton className="accordion-button">
                <Box flexGrow={1}>
                    <Heading size="md" color="primary" py={4} textAlign="left">
                        ReadMe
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
});

export default ProjectOverviewAccordionItemReadMe;
