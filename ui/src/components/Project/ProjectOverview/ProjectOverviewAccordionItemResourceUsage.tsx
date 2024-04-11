import {
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Avatar,
    Box,
    Button,
    Heading,
    IconButton,
    Text,
    Tooltip,
} from '@chakra-ui/react';
import { CopyIcon, DownloadIcon } from 'lucide-react';
import { forwardRef } from 'react';
import ProjectOverviewAccordionItemReesourceUsageChart from './ProjectOverviewAccordionItemResourceUsageChart';
import './ProjectOverview.styles.css';
import ProjectOverviewAccordionItemResourceUsageList from './ProjectOverviewAccordionItemResourceUsageList';
import useGetResources from '../../../hooks/useGetResources';

const ProjectOverviewAccordionItemResourceUsage = forwardRef(function ProjectOverviewAccordionItemResourceUsage(
    props,
    ref: React.ForwardedRef<HTMLDivElement>
) {
    const { resources } = useGetResources();

    return (
        <AccordionItem ref={ref}>
            <AccordionButton className="accordion-button">
                <Box flexGrow={1}>
                    <Heading size="md" color="primary" py={4} textAlign="left">
                        App Resource Usage
                    </Heading>
                </Box>
                <AccordionIcon />
            </AccordionButton>
            <AccordionPanel py={4}>
                <Box>
                    <Heading color="primary.600" size="sm">
                        Resources:
                    </Heading>
                    <Box mb="4">
                        <Text fontSize="sm" color="muted" mt="4">
                            The following resources will be used to run jobs submitted in this project.
                        </Text>
                        <ProjectOverviewAccordionItemResourceUsageList resources={resources} />
                    </Box>
                </Box>
                <Box>
                    <Heading color="primary.600" size="sm">
                        Resource usage overview:
                    </Heading>
                    <Box>
                        <ProjectOverviewAccordionItemReesourceUsageChart />
                    </Box>
                </Box>
                <Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center" my="2">
                        <Heading color="primary.600" size="sm">
                            Apps & Citations:
                        </Heading>
                        <Button colorScheme="secondary" size="sm" rightIcon={<DownloadIcon size="16" />}>
                            Download all citations
                        </Button>
                    </Box>
                    <Text fontSize="sm" color="muted">
                        The following apps were used to generate the data in this project. Please use the given
                        citations to cite the Apps/Resources used.
                    </Text>
                    <Box maxH={`${70 * 5}px`} overflowY="auto">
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
                    </Box>
                </Box>
            </AccordionPanel>
        </AccordionItem>
    );
});

export default ProjectOverviewAccordionItemResourceUsage;
