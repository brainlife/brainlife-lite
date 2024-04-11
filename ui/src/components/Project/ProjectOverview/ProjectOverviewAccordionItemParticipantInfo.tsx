import {
    AccordionItem,
    AccordionButton,
    AccordionIcon,
    AccordionPanel,
    Box,
    Heading,
    Text,
    TableContainer,
    Table,
    Thead,
    Tr,
    Th,
    Tbody,
    Td,
} from '@chakra-ui/react';
import './ProjectOverview.styles.css';
import { forwardRef } from 'react';

const ProjectOverviewAccordionItemParticipantInfo = forwardRef(function ProjectOverviewAccordionItemParticipantInfo(
    props,
    ref: React.ForwardedRef<HTMLDivElement>
) {
    return (
        <AccordionItem ref={ref}>
            <AccordionButton className="accordion-button">
                <Box flexGrow={1}>
                    <Heading size="md" color="primary" py={4} textAlign="left">
                        Participant Info (3)
                    </Heading>
                </Box>
                <AccordionIcon />
            </AccordionButton>
            <AccordionPanel pb={4}>
                <Box mb={4}>
                    <Text fontSize="sm" color="muted" mb="2">
                        This section provides information for each subject and can be used for group analysis.
                    </Text>
                    <Box>
                        <TableContainer>
                            <Table variant="striped" size="sm">
                                <Thead>
                                    <Tr>
                                        <Th>Subject</Th>
                                        <Th>Gender</Th>
                                        <Th>Handedness</Th>
                                        <Th>Age</Th>
                                        <Th>Sex</Th>
                                    </Tr>
                                </Thead>
                                <Tbody>
                                    <Tr>
                                        <Td>01</Td>
                                        <Td></Td>
                                        <Td></Td>
                                        <Td>12</Td>
                                        <Td>F</Td>
                                    </Tr>
                                    <Tr>
                                        <Td>03</Td>
                                        <Td></Td>
                                        <Td></Td>
                                        <Td>25</Td>
                                        <Td>F</Td>
                                    </Tr>
                                    <Tr>
                                        <Td>02</Td>
                                        <Td></Td>
                                        <Td></Td>
                                        <Td>34</Td>
                                        <Td>M</Td>
                                    </Tr>
                                </Tbody>
                            </Table>
                        </TableContainer>
                    </Box>
                </Box>
            </AccordionPanel>
        </AccordionItem>
    );
});

export default ProjectOverviewAccordionItemParticipantInfo;
