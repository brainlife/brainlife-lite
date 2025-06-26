import { AccordionButton, AccordionIcon, AccordionItem, AccordionPanel, Box, Heading, Text } from '@chakra-ui/react';
import { forwardRef } from 'react';
import Markdown from '@components/Markdown/Markdown';
import '@features/ProjectOverview/ProjectOverview.styles.css';

const ProjectOverviewAccordionItemReadMe = forwardRef(function ProjectOverviewAccordionItemReadMe(
    props: {
        readme: string | undefined;
    },
    ref: React.ForwardedRef<HTMLDivElement>
) {
    return (
                <Box flexGrow={1}>
                    <Heading size="md" color="primary.500" textAlign="left">
                        ReadMe
                    </Heading>
                </Box>
                <Box mb={4}>
                    {!props.readme && <Text color="warning">No ReadMe</Text>}
                    <Markdown markdown={props?.readme} />
                </Box>
    );
});

export default ProjectOverviewAccordionItemReadMe;
