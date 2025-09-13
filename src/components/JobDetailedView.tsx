import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Avatar,
    Box,
    Divider,
    Heading,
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
import DatatypeChakra from './DatatypeChakra';
import { ArrowRight } from 'lucide-react';

function JobDetailedView() {
    return (
        <Box>
            <Stepper index={0} orientation="vertical">
                <Step style={{ marginBottom: '1rem', width: '100%' }}>
                    <StepIndicator mr="4">
                        <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>
                    <Box flexGrow={1}>
                        <StepTitle>Stage from archive</StepTitle>
                        <Box borderRadius="md" mt="2" fontSize="md" bgColor="success" color="white" p={4}>
                            FINISHED
                            <br />
                            <i>Successfully completed in 0.21 mins on stager</i>
                            <Box mt="2" bgColor="white" color="black" width="100%">
                                <Accordion allowMultiple defaultIndex={[0, 2]}>
                                    <AccordionItem>
                                        <AccordionButton py={3}>
                                            <Heading flexGrow={1} textAlign="left" size="sm">
                                                Summary
                                            </Heading>
                                            <AccordionIcon />
                                        </AccordionButton>
                                        <Divider />
                                        <AccordionPanel>
                                            <Box display="flex" justifyContent="space-between">
                                                <div style={{ width: '30%' }}>
                                                    <Heading size="xs">Input(s)</Heading>
                                                </div>
                                                <div style={{ width: '30px' }}></div>
                                                <div style={{ width: '200px' }}></div>
                                                <div style={{ width: '30px' }}></div>
                                                <div style={{ width: '30%' }}>
                                                    <Heading size="xs">Output(s)</Heading>
                                                </div>
                                            </Box>
                                            <Box display="flex" alignItems="center" justifyContent="space-between">
                                                <Box width="30%">
                                                    <Box my="2">
                                                        <Text color="orange">No inputs</Text>
                                                    </Box>
                                                </Box>
                                                <Box width="40px" display="flex" justifyContent="center">
                                                    <ArrowRight />
                                                </Box>
                                                <Box
                                                    width="150px"
                                                    display="flex"
                                                    alignItems="center"
                                                    justifyContent="center"
                                                    padding="2"
                                                    borderRadius="md"
                                                    minH="60px"
                                                    bgColor="gray.100"
                                                >
                                                    Stager
                                                </Box>
                                                <Box width="40px" display="flex" justifyContent="center">
                                                    <ArrowRight />
                                                </Box>
                                                <Box width="30%">
                                                    <Box my="1">
                                                        <Box my="4">
                                                            <DatatypeChakra
                                                                name="freesurfer"
                                                                supportsJupyterNotebook
                                                                datatypeTags={[]}
                                                            />
                                                        </Box>
                                                        <Box my="4">
                                                            <DatatypeChakra
                                                                name="mask"
                                                                supportsJupyterNotebook={false}
                                                                datatypeTags={[]}
                                                            />
                                                        </Box>
                                                        <Box my="$">
                                                            <DatatypeChakra
                                                                name="dwi"
                                                                supportsJupyterNotebook
                                                                datatypeTags={[]}
                                                            />
                                                        </Box>
                                                    </Box>
                                                </Box>
                                            </Box>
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
                                            Lorem ipsum dolor sit amet consectetur adipisicing elit. Impedit sunt
                                            repellat quis aliquam laborum cum eos delectus sit perspiciatis at
                                            architecto vel eum distinctio, earum expedita consequatur exercitationem!
                                            Dignissimos, tenetur.
                                        </AccordionPanel>
                                    </AccordionItem>
                                    <AccordionItem>
                                        <AccordionButton py={3}>
                                            <Heading flexGrow={1} textAlign="left" size="sm">
                                                Output Data
                                            </Heading>
                                            <AccordionIcon />
                                        </AccordionButton>
                                        <AccordionPanel>
                                            Lorem ipsum dolor sit amet consectetur adipisicing elit. Eos sit explicabo
                                            odio alias voluptatem tenetur rem numquam, tempora repellat saepe laborum
                                            illo. Magnam repellat, rem vero itaque facere nisi rerum.
                                        </AccordionPanel>
                                    </AccordionItem>
                                </Accordion>
                            </Box>
                        </Box>
                    </Box>
                    <StepSeparator />
                </Step>
                <Step style={{ marginBottom: '1rem', width: '100%' }}>
                    <StepIndicator mr="4">
                        <Avatar w="32px" h="32px" />
                    </StepIndicator>
                    <Box flexGrow={1}>
                        <StepTitle>Freesurfer 7.1.1</StepTitle>
                        <StepDescription>
                            Freesurfer segments the t1w anatomical data into functionally different parts of the brain.
                            Segmentation/parcellation can then be fed to many other subsequent analysis.
                        </StepDescription>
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
                                <Accordion allowMultiple defaultIndex={[0, 2]}>
                                    <AccordionItem>
                                        <AccordionButton py={3}>
                                            <Heading flexGrow={1} textAlign="left" size="sm">
                                                Summary
                                            </Heading>
                                            <AccordionIcon />
                                        </AccordionButton>
                                        <Divider />
                                        <AccordionPanel>
                                            <Box display="flex" justifyContent="space-between">
                                                <div style={{ width: '30%' }}>
                                                    <Heading size="xs">Input(s)</Heading>
                                                </div>
                                                <div style={{ width: '30px' }}></div>
                                                <div style={{ width: '200px' }}></div>
                                                <div style={{ width: '30px' }}></div>
                                                <div style={{ width: '30%' }}>
                                                    <Heading size="xs">Output(s)</Heading>
                                                </div>
                                            </Box>
                                            <Box display="flex" alignItems="center" justifyContent="space-between">
                                                <Box width="30%">
                                                    <Box my="4">
                                                        <DatatypeChakra
                                                            name="mask"
                                                            supportsJupyterNotebook={false}
                                                            datatypeTags={[
                                                                'qsiprep',
                                                                'preprocessed',
                                                                'normalized',
                                                                'single_shell',
                                                                'dwi',
                                                                'brain',
                                                            ]}
                                                        />
                                                    </Box>
                                                    <Box my="4">
                                                        <DatatypeChakra
                                                            name="dwi"
                                                            supportsJupyterNotebook
                                                            datatypeTags={[
                                                                'preprocessed',
                                                                'qsiprep',
                                                                'normalized',
                                                                'single_shell',
                                                            ]}
                                                        />
                                                    </Box>
                                                    <Box my="4">
                                                        <DatatypeChakra
                                                            name="freesurfer"
                                                            supportsJupyterNotebook
                                                            datatypeTags={['preprocessed', 'acpc_aligned']}
                                                        />
                                                    </Box>
                                                </Box>
                                                <Box width="40px" display="flex" justifyContent="center">
                                                    <ArrowRight />
                                                </Box>
                                                <Box
                                                    width="200px"
                                                    display="flex"
                                                    alignItems="center"
                                                    justifyContent="center"
                                                    padding="2"
                                                    borderRadius="md"
                                                    minH="60px"
                                                    bgColor="gray.100"
                                                >
                                                    Freesurfer 7.1.1
                                                </Box>
                                                <Box width="40px" display="flex" justifyContent="center">
                                                    <ArrowRight />
                                                </Box>
                                                <Box width="30%">
                                                    <Box my="1">
                                                        <DatatypeChakra
                                                            name="wmc"
                                                            supportsJupyterNotebook
                                                            datatypeTags={[]}
                                                        />
                                                    </Box>
                                                </Box>
                                            </Box>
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
                                            Lorem ipsum dolor sit amet consectetur adipisicing elit. Impedit sunt
                                            repellat quis aliquam laborum cum eos delectus sit perspiciatis at
                                            architecto vel eum distinctio, earum expedita consequatur exercitationem!
                                            Dignissimos, tenetur.
                                        </AccordionPanel>
                                    </AccordionItem>
                                    <AccordionItem>
                                        <AccordionButton py={3}>
                                            <Heading flexGrow={1} textAlign="left" size="sm">
                                                Output Data
                                            </Heading>
                                            <AccordionIcon />
                                        </AccordionButton>
                                        <AccordionPanel>
                                            Lorem ipsum dolor sit amet consectetur adipisicing elit. Eos sit explicabo
                                            odio alias voluptatem tenetur rem numquam, tempora repellat saepe laborum
                                            illo. Magnam repellat, rem vero itaque facere nisi rerum.
                                        </AccordionPanel>
                                    </AccordionItem>
                                </Accordion>
                            </Box>
                        </Box>
                    </Box>
                    <StepSeparator />
                </Step>
                <Step style={{ marginBottom: '1rem' }}>
                    <StepIndicator mr="4">
                        <Avatar w="32px" h="32px" />
                    </StepIndicator>
                    <Box>
                        <StepTitle>FSL Anat (T1)</StepTitle>
                        <StepDescription>
                            fsl_anat (https://fsl.fmrib.ox.ac.uk/fsl/fslwiki/fsl_anat) provides a general pipeline for
                            processing anatomical images (e.g. T1-weighted scans).
                        </StepDescription>
                    </Box>
                </Step>
            </Stepper>
        </Box>
    );
}

export default JobDetailedView;
