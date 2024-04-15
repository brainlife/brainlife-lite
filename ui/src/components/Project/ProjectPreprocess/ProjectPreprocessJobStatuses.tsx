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
    Heading,
    Input,
    Step,
    StepDescription,
    StepIcon,
    StepIndicator,
    StepNumber,
    StepSeparator,
    StepStatus,
    StepTitle,
    Stepper,
    Text,
} from '@chakra-ui/react';
import { BrainCog, PlayCircle, TrashIcon } from 'lucide-react';

function ProjectPreprocessJobStatuses() {
    return (
        <Box>
            <Box my={8} display="flex">
                <Box width="70%">
                    <Box mb={6} display="flex" justifyContent="flex-start">
                        <Button colorScheme="green" width="150px" size="sm" mr="4" rightIcon={<BrainCog size="18" />}>
                            Add data
                        </Button>
                        <Button colorScheme="blue" width="150px" size="sm" mr="4" rightIcon={<PlayCircle size="18" />}>
                            Run app on data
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
                <Box width="2%"></Box>
                <Box width="28%">
                    <Box position="sticky" top="1rem">
                        <Button width="100%" size="sm" colorScheme="green" rightIcon={<AddIcon />}>
                            New job
                        </Button>
                        <Box my={4}>
                            <Input placeholder="Search for job" />
                        </Box>
                        <Box></Box>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectPreprocessJobStatuses;
