import { AddIcon } from '@chakra-ui/icons';
import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Avatar,
    Box,
    Button,
    FormControl,
    Heading,
    Input,
    Select,
    Step,
    StepDescription,
    StepIcon,
    StepIndicator,
    StepNumber,
    StepSeparator,
    StepStatus,
    StepTitle,
    Stepper,
    Table,
    TableContainer,
    Tbody,
    Td,
    Text,
    Th,
    Thead,
    Tr,
} from '@chakra-ui/react';
import { BrainCog, PlayCircle, SearchIcon, TrashIcon } from 'lucide-react';

function ProjectPreprocessJobStatuses() {
    return (
        <Box>
            <Box my={8} display="flex">
                <Box width="700px">
                    <Box mb={6} display="flex" justifyContent="flex-start">
                        <Button colorScheme="green" width="150px" size="sm" mr="4" rightIcon={<BrainCog size="18" />}>
                            Add data to job
                        </Button>
                        <Button colorScheme="blue" width="150px" size="sm" mr="4" rightIcon={<PlayCircle size="18" />}>
                            Run app in job
                        </Button>
                        <Button size="sm" width="150px" colorScheme="red" rightIcon={<TrashIcon size="18" />}>
                            Delete this job
                        </Button>
                    </Box>
                    <Box>
                        <Stepper index={0} orientation="vertical">
                            <Step style={{ marginBottom: '1rem', width: '100%' }}>
                                <StepIndicator mr="4">
                                    <StepStatus
                                        complete={<StepIcon />}
                                        incomplete={<StepNumber />}
                                        active={<StepNumber />}
                                    />
                                </StepIndicator>
                                <Box flexGrow={1}>
                                    <StepTitle>
                                        <Heading size="sm">Stage from archive</Heading>
                                    </StepTitle>
                                    <StepDescription>
                                        <Box
                                            borderRadius="md"
                                            mt="2"
                                            fontSize="md"
                                            bgColor="success"
                                            color="white"
                                            p={4}
                                        >
                                            FINISHED
                                            <br />
                                            <i>Successfully completed in 0.21 mins on stager</i>
                                            <Box mt="2" bgColor="white" color="black" width="100%">
                                                <Accordion allowToggle allowMultiple>
                                                    <AccordionItem>
                                                        <AccordionButton py={3}>
                                                            <Heading flexGrow={1} textAlign="left" size="sm">
                                                                Input
                                                            </Heading>
                                                            <AccordionIcon />
                                                        </AccordionButton>
                                                        <AccordionPanel>
                                                            Lorem ipsum dolor sit amet consectetur adipisicing elit. Eos
                                                            sit explicabo odio alias voluptatem tenetur rem numquam,
                                                            tempora repellat saepe laborum illo. Magnam repellat, rem
                                                            vero itaque facere nisi rerum.
                                                        </AccordionPanel>
                                                    </AccordionItem>
                                                    <AccordionItem>
                                                        <AccordionButton py={3}>
                                                            <Heading flexGrow={1} textAlign="left" size="sm">
                                                                Output
                                                            </Heading>
                                                            <AccordionIcon />
                                                        </AccordionButton>
                                                        <AccordionPanel>
                                                            Lorem ipsum dolor sit amet consectetur adipisicing elit. Eos
                                                            sit explicabo odio alias voluptatem tenetur rem numquam,
                                                            tempora repellat saepe laborum illo. Magnam repellat, rem
                                                            vero itaque facere nisi rerum.
                                                        </AccordionPanel>
                                                    </AccordionItem>
                                                    <AccordionItem>
                                                        <AccordionButton py={3}>
                                                            <Heading flexGrow={1} textAlign="left" size="sm">
                                                                Files / Logs
                                                            </Heading>
                                                            <AccordionIcon />
                                                        </AccordionButton>
                                                        <AccordionPanel>
                                                            Lorem ipsum dolor sit amet consectetur adipisicing elit.
                                                            Impedit sunt repellat quis aliquam laborum cum eos delectus
                                                            sit perspiciatis at architecto vel eum distinctio, earum
                                                            expedita consequatur exercitationem! Dignissimos, tenetur.
                                                        </AccordionPanel>
                                                    </AccordionItem>
                                                </Accordion>
                                            </Box>
                                        </Box>
                                    </StepDescription>
                                </Box>
                                <StepSeparator />
                            </Step>
                            <Step style={{ marginBottom: '1rem', width: '100%' }}>
                                <StepIndicator mr="4">
                                    <Avatar w="32px" h="32px" />
                                </StepIndicator>
                                <Box flexGrow={1}>
                                    <StepTitle>
                                        <Heading size="sm">Freesurfer 7.1.1</Heading>
                                    </StepTitle>
                                    <StepDescription>
                                        <Text fontSize="sm">
                                            Freesurfer segments the t1w anatomical data into functionally different
                                            parts of the brain. Segmentation/parcellation can then be fed to many other
                                            subsequent analysis.
                                        </Text>
                                        <Box
                                            borderRadius="md"
                                            mt="2"
                                            fontSize="md"
                                            bgColor="rgba(0, 123, 255, 0.8)"
                                            color="white"
                                            p={4}
                                        >
                                            Looking for resources
                                            <br />
                                            <i>Searching for available resources...</i>
                                            <Box mt="2" bgColor="white" color="black" width="100%">
                                                <Accordion allowToggle allowMultiple>
                                                    <AccordionItem>
                                                        <AccordionButton py={3}>
                                                            <Heading flexGrow={1} textAlign="left" size="sm">
                                                                Input
                                                            </Heading>
                                                            <AccordionIcon />
                                                        </AccordionButton>
                                                        <AccordionPanel>
                                                            Lorem ipsum dolor sit amet consectetur adipisicing elit. Eos
                                                            sit explicabo odio alias voluptatem tenetur rem numquam,
                                                            tempora repellat saepe laborum illo. Magnam repellat, rem
                                                            vero itaque facere nisi rerum.
                                                        </AccordionPanel>
                                                    </AccordionItem>
                                                    <AccordionItem>
                                                        <AccordionButton py={3}>
                                                            <Heading flexGrow={1} textAlign="left" size="sm">
                                                                Output
                                                            </Heading>
                                                            <AccordionIcon />
                                                        </AccordionButton>
                                                        <AccordionPanel>
                                                            Lorem ipsum dolor sit amet consectetur adipisicing elit. Eos
                                                            sit explicabo odio alias voluptatem tenetur rem numquam,
                                                            tempora repellat saepe laborum illo. Magnam repellat, rem
                                                            vero itaque facere nisi rerum.
                                                        </AccordionPanel>
                                                    </AccordionItem>
                                                    <AccordionItem>
                                                        <AccordionButton py={3}>
                                                            <Heading flexGrow={1} textAlign="left" size="sm">
                                                                Files / Logs
                                                            </Heading>
                                                            <AccordionIcon />
                                                        </AccordionButton>
                                                        <AccordionPanel>
                                                            Lorem ipsum dolor sit amet consectetur adipisicing elit.
                                                            Impedit sunt repellat quis aliquam laborum cum eos delectus
                                                            sit perspiciatis at architecto vel eum distinctio, earum
                                                            expedita consequatur exercitationem! Dignissimos, tenetur.
                                                        </AccordionPanel>
                                                    </AccordionItem>
                                                </Accordion>
                                            </Box>
                                        </Box>
                                    </StepDescription>
                                </Box>
                                <StepSeparator />
                            </Step>
                            <Step style={{ marginBottom: '1rem' }}>
                                <StepIndicator mr="4">
                                    <Avatar w="32px" h="32px" />
                                </StepIndicator>
                                <Box>
                                    <StepTitle>
                                        <Heading size="sm">FSL Anat (T1)</Heading>
                                    </StepTitle>
                                    <StepDescription>
                                        <Text fontSize="sm">
                                            fsl_anat (https://fsl.fmrib.ox.ac.uk/fsl/fslwiki/fsl_anat) provides a
                                            general pipeline for processing anatomical images (e.g. T1-weighted scans).
                                        </Text>
                                        <Text fontSize="sm"></Text>
                                    </StepDescription>
                                </Box>
                            </Step>
                        </Stepper>
                    </Box>
                </Box>
                <Box width="60px"></Box>
                <Box flexGrow={1}>
                    <Box position="sticky" top="1rem" width="100%">
                        <Button width="100%" size="sm" colorScheme="green" rightIcon={<AddIcon />}>
                            New job
                        </Button>
                        <Box my={2} display="flex">
                            <FormControl size="sm">
                                <Input placeholder="Search for job" />
                            </FormControl>
                        </Box>
                        <Box my="2" display="flex" justifyContent="space-between">
                            <FormControl width="48%">
                                <Select placeholder="Status" size="sm">
                                    <option>All</option>
                                    <option>Requested</option>
                                    <option>Running</option>
                                    <option>Complete</option>
                                    <option>Failed</option>
                                </Select>
                            </FormControl>
                            <FormControl width="48%">
                                <Select placeholder="Sort by" size="sm">
                                    <option>Date Created</option>
                                    <option>Last Modified</option>
                                </Select>
                            </FormControl>
                        </Box>
                        <Box>
                            <TableContainer maxHeight="calc(100vh - (72px + 32px + 32px) - 1.5rem)" overflowY="auto">
                                <Table size="sm" variant="striped">
                                    <Thead position="sticky" top="0" bgColor="white">
                                        <Tr>
                                            <Th padding="6px">Job</Th>
                                            <Th padding="6px">Automation</Th>
                                            <Th padding="6px">Create Date</Th>
                                            <Th padding="6px">Last Updated</Th>
                                        </Tr>
                                    </Thead>
                                    <Tbody>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3q498h938gq9843q4</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2021-01-01</Td>
                                            <Td padding="6px">2024-04-13</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>2378r23g87shi</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-04-21</Td>
                                            <Td padding="6px">2024-04-13</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>aer903gu99ubgn</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>a98h3a9g8g</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3498g398bb</Text>
                                            </Td>
                                            <Td padding="6px">DWI Pipeline</Td>
                                            <Td padding="6px">2023-08-01</Td>
                                            <Td padding="6px">2024-04-28</Td>
                                        </Tr>
                                    </Tbody>
                                </Table>
                            </TableContainer>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectPreprocessJobStatuses;
