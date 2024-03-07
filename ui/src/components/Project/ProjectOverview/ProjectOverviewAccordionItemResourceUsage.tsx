import {
    AccordionItem,
    AccordionButton,
    AccordionIcon,
    AccordionPanel,
    Heading,
    Box,
    Text,
    Avatar,
    Link as ChakraLink,
    Button,
    IconButton,
} from '@chakra-ui/react';
import { CopyIcon, DownloadIcon } from 'lucide-react';
import { forwardRef } from 'react';
import { Link } from 'react-router-dom';

const ProjectOverviewAccordionItemResourceUsage = forwardRef(function ProjectOverviewAccordionItemResourceUsage(
    props,
    ref: React.ForwardedRef<HTMLDivElement>
) {
    return (
        <AccordionItem ref={ref}>
            <AccordionButton>
                <Box flexGrow={1}>
                    <Heading size="md" color="primary" py={4} textAlign="left">
                        App Resource Usage
                    </Heading>
                </Box>
                <AccordionIcon />
            </AccordionButton>
            <AccordionPanel py={4}>
                <Box my={4}>
                    <Heading color="primary" size="sm">
                        Resource usage overview:
                    </Heading>
                    <Box></Box>
                </Box>
                <Box my={4}>
                    <Heading color="primary" size="sm">
                        Apps & Citations:
                        <Button ml={4} colorScheme="secondary" my={2} size="xs" rightIcon={<DownloadIcon size="14" />}>
                            Download all citations
                        </Button>
                    </Heading>
                    <Text fontSize="sm" color="muted">
                        The following apps were used to generate the data in this project. Please use the given
                        citations to cite the Apps/Resources used.
                    </Text>
                    <Box my={2}>
                        <Box display="flex" my={3} alignItems="center">
                            <Avatar mr="4" size="sm" />
                            <Box flexGrow={1}>
                                <ChakraLink as={Link} to={`/apps/some-app-id`} color="secondary">
                                    Generate images of tensor
                                </ChakraLink>
                                <Text fontSize="sm">
                                    Caron, B. (2020). Generate images of tensor. brainlife.io.
                                    https://doi.org/10.25663/BRAINLIFE.APP.302
                                </Text>
                            </Box>
                            <Box ml={4}>
                                <IconButton
                                    variant="outline"
                                    size="sm"
                                    colorScheme="secondary"
                                    aria-label="copy citation"
                                >
                                    <CopyIcon size="18" />
                                </IconButton>
                            </Box>
                        </Box>
                        <Box display="flex" my={3} alignItems="center">
                            <Avatar mr="4" size="sm" />
                            <Box flexGrow={1}>
                                <ChakraLink as={Link} to={`/apps/some-app-id`} color="secondary">
                                    Convert assignments from structural connectivity to wmc datatype
                                </ChakraLink>
                                <Text fontSize="sm">
                                    Caron, B. (2023). Convert assignments from structural connectivity to wmc datatype.
                                    brainlife.io. https://doi.org/10.25663/BRAINLIFE.APP.766
                                </Text>
                            </Box>
                            <Box ml={4}>
                                <IconButton
                                    variant="outline"
                                    size="sm"
                                    colorScheme="secondary"
                                    aria-label="copy citation"
                                >
                                    <CopyIcon size="18" />
                                </IconButton>
                            </Box>
                        </Box>
                        <Box display="flex" my={3} alignItems="center">
                            <Avatar mr="4" size="sm" />
                            <Box flexGrow={1}>
                                <ChakraLink as={Link} to={`/apps/some-app-id`} color="secondary">
                                    Tractography quality check
                                </ChakraLink>
                                <Text fontSize="sm">
                                    Caron, B., Pestilli, F., Berto, G., & Team, T. B. (2019). Tractography quality
                                    check. brainlife.io. https://doi.org/10.25663/BRAINLIFE.APP.189
                                </Text>
                            </Box>
                            <Box ml={4}>
                                <IconButton
                                    variant="outline"
                                    size="sm"
                                    colorScheme="secondary"
                                    aria-label="copy citation"
                                >
                                    <CopyIcon size="18" />
                                </IconButton>
                            </Box>
                        </Box>
                        <Box display="flex" my={3} alignItems="center">
                            <Avatar mr="4" size="sm" />
                            <Box flexGrow={1}>
                                <ChakraLink as={Link} to={`/apps/some-app-id`} color="secondary">
                                    Track Density Masks
                                </ChakraLink>
                                <Text fontSize="sm">
                                    Bullock, D. (2021). Track Density Masks. brainlife.io.
                                    https://doi.org/10.25663/BRAINLIFE.APP.498
                                </Text>
                            </Box>
                            <Box ml={4}>
                                <IconButton
                                    variant="outline"
                                    size="sm"
                                    colorScheme="secondary"
                                    aria-label="copy citation"
                                >
                                    <CopyIcon size="18" />
                                </IconButton>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </AccordionPanel>
        </AccordionItem>
    );
});

export default ProjectOverviewAccordionItemResourceUsage;
