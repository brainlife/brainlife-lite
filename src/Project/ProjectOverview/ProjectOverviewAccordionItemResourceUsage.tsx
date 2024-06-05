import {
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Box,
    Button,
    Heading,
    Text,
} from '@chakra-ui/react';
import { DownloadIcon } from 'lucide-react';
import { forwardRef } from 'react';
import './ProjectOverview.styles.css';
import ProjectOverviewAccordionItemResourceUsageApps from './ProjectOverviewAccordionItemResourceUsageApps';
import ProjectOverviewAccordionItemReesourceUsageChart from './ProjectOverviewAccordionItemResourceUsageChart';
import ProjectOverviewAccordionItemResourceUsageResources from './ProjectOverviewAccordionItemResourceUsageResources';
import ProjectOverviewAccordionItemResourcesAvailable from './ProjectOverviewAccordionItemResourcesAvailable';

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
                    <Heading color="primary.500" size="md" mb="1">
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
                    <Heading color="primary.500" size="md" mb="4">
                        Resource usage overview:
                    </Heading>
                    <Box width="100%" mb="4">
                        <ProjectOverviewAccordionItemReesourceUsageChart />
                    </Box>
                </Box>
                <Box>
                    <Box display="flex" justifyContent="space-between" mb="4">
                        <Box>
                            <Heading color="primary.500" size="md" mb="1">
                                Apps & Citations:
                            </Heading>
                            <Text fontSize="sm" color="muted">
                                The following were used to generate the data in this project. Please use the given
                                citations to cite the Apps/Resources used.
                            </Text>
                        </Box>
                        <Button
                            colorScheme="secondary"
                            size="sm"
                            rightIcon={<DownloadIcon size="16" />}
                            minWidth="200px"
                        >
                            Download all citations
                        </Button>
                    </Box>
                    <ProjectOverviewAccordionItemResourceUsageApps />
                    <ProjectOverviewAccordionItemResourceUsageResources />
                    {/* <Box maxH={`${70 * 5}px`} overflowY="auto">
                        <Box display="flex" my={3} alignItems="center">
                            <Avatar mr="4" size="sm" />
                            <Box flexGrow={1}>
                                <Heading size="sm" color="secondary">
                                    Generate images of tensor
                                </Heading>
                                <Text fontSize="sm">
                                    Caron, B. (2020). Generate images of tensor. brainlife.io.
                                    https://doi.org/10.25663/BRAINLIFE.APP.302
                                </Text>
                            </Box>
                            <Box ml={4}>
                                <Tooltip label="Copy citation" placement="top">
                                    <IconButton
                                        variant="outline"
                                        size="sm"
                                        colorScheme="secondary"
                                        aria-label="copy citation"
                                    >
                                        <CopyIcon size="18" />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        </Box>
                        <Box display="flex" my={3} alignItems="center">
                            <Avatar mr="4" size="sm" />
                            <Box flexGrow={1}>
                                <Heading size="sm" color="secondary">
                                    Convert assignments from structural connectivity to wmc datatype
                                </Heading>
                                <Text fontSize="sm">
                                    Caron, B. (2023). Convert assignments from structural connectivity to wmc datatype.
                                    brainlife.io. https://doi.org/10.25663/BRAINLIFE.APP.766
                                </Text>
                            </Box>
                            <Box ml={4}>
                                <Tooltip label="Copy citation" placement="top">
                                    <IconButton
                                        variant="outline"
                                        size="sm"
                                        colorScheme="secondary"
                                        aria-label="copy citation"
                                    >
                                        <CopyIcon size="18" />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        </Box>
                        <Box display="flex" my={3} alignItems="center">
                            <Avatar mr="4" size="sm" />
                            <Box flexGrow={1}>
                                <Heading size="sm" color="secondary">
                                    Tractography quality check
                                </Heading>
                                <Text fontSize="sm">
                                    Caron, B., Pestilli, F., Berto, G., & Team, T. B. (2019). Tractography quality
                                    check. brainlife.io. https://doi.org/10.25663/BRAINLIFE.APP.189
                                </Text>
                            </Box>
                            <Box ml={4}>
                                <Tooltip label="Copy citation" placement="top">
                                    <IconButton
                                        variant="outline"
                                        size="sm"
                                        colorScheme="secondary"
                                        aria-label="copy citation"
                                    >
                                        <CopyIcon size="18" />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        </Box>
                        <Box display="flex" my={3} alignItems="center">
                            <Avatar mr="4" size="sm" />
                            <Box flexGrow={1}>
                                <Heading size="sm" color="secondary">
                                    Track Density Masks
                                </Heading>
                                <Text fontSize="sm">
                                    Bullock, D. (2021). Track Density Masks. brainlife.io.
                                    https://doi.org/10.25663/BRAINLIFE.APP.498
                                </Text>
                            </Box>
                            <Box ml={4}>
                                <Tooltip label="Copy citation" placement="top">
                                    <IconButton
                                        variant="outline"
                                        size="sm"
                                        colorScheme="secondary"
                                        aria-label="copy citation"
                                    >
                                        <CopyIcon size="18" />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        </Box>
                    </Box> */}
                </Box>
            </AccordionPanel>
        </AccordionItem>
    );
});

export default ProjectOverviewAccordionItemResourceUsage;
