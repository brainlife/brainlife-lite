import { AccordionItem, AccordionButton, AccordionIcon, AccordionPanel, Box, Heading } from '@chakra-ui/react';

function ProjectOverviewAccordionItemParticipantInfo() {
    return (
        <AccordionItem>
            <AccordionButton>
                <Box flexGrow={1}>
                    <Heading size="md" color="primary" py={4} textAlign="left">
                        Participant Info (3)
                    </Heading>
                </Box>
                <AccordionIcon />
            </AccordionButton>
            <AccordionPanel pb={4}>
                Lorem ipsum dolor sit, amet consectetur adipisicing elit. Error eveniet eligendi consequatur sapiente
                nostrum ex porro corrupti vero nisi ducimus nihil inventore similique ea odio laboriosam, sunt, tempora
                dicta impedit?
            </AccordionPanel>
        </AccordionItem>
    );
}

export default ProjectOverviewAccordionItemParticipantInfo;
