import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Avatar,
    Badge,
    Box,
    Button,
    Card,
    CardBody,
    CardHeader,
    Link as ChakraLink,
    Code,
    Heading,
    Tab,
    TabList,
    Tabs,
    Text,
} from '@chakra-ui/react';
import { Edit } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import Datatype from '../../components/Datatype';
import useGetPublicationById from '../../hooks/useGetPublicationById';

function ProjectPublication() {
    const { publicationId } = useParams<{ publicationId: string }>();
    const publication = useGetPublicationById(publicationId);

    return (
        <Box>
            <Box mb="4">
                <ChakraLink as={Link} to=".." color="primary">
                    Go back to publications
                </ChakraLink>
            </Box>
            <Box display="flex">
                <Box flexGrow="1">
                    <Heading size="lg" color="primary">
                        {publication?.name}
                    </Heading>
                </Box>
                <Button colorScheme="secondary" leftIcon={<Edit />}>
                    Edit Publication
                </Button>
            </Box>
            <Text color="muted">{publication?.description}</Text>
            <Box mt="1">
                <Badge p="1" mr="1" colorScheme="teal">
                    Created: {publication?.create_date}
                </Badge>
                <Badge p="1" colorScheme="primary">
                    DOI: {publication?.doi}
                </Badge>
            </Box>
            <Box mt="6">
                <Box display="flex">
                    <Box mr={4} flexGrow={1}>
                        <Accordion defaultIndex={[(publication?.releases?.length || 1) - 1]} allowMultiple>
                            {(publication?.releases || []).map((release, index) => (
                                <AccordionItem key={release.id}>
                                    <AccordionButton p="1rem">
                                        <Heading color="primary" size="md">
                                            RELEASE {index + 1}
                                        </Heading>
                                        <AccordionIcon marginLeft="auto" />
                                    </AccordionButton>
                                    <AccordionPanel>
                                        <Box>
                                            <Box mb="6">
                                                <Heading color="primary" size="md">
                                                    Data
                                                </Heading>
                                                <Text color="muted">
                                                    The following data objects are published as part of this release.
                                                </Text>
                                                <Box mt="2">
                                                    {release.datatypes.map((datatype) => (
                                                        <Box key={datatype._id} mb="3">
                                                            <Datatype
                                                                key={datatype._id}
                                                                supportsJupyterNotebook={Math.random() > 0.5}
                                                                datatypeTags={datatype._datatype_tags || []}
                                                                name={datatype.name}
                                                                description={datatype.desc}
                                                            />
                                                        </Box>
                                                    ))}
                                                </Box>
                                            </Box>
                                            <Box mb="6">
                                                <Heading color="primary" size="md">
                                                    Preprocessing
                                                </Heading>
                                                <Text color="muted">
                                                    The following Apps were used to generate the data in this release.
                                                </Text>
                                                <Box mt="2">
                                                    <Card mb="4">
                                                        <CardHeader p="4">
                                                            <Box display="flex" alignItems="center">
                                                                <Avatar size="sm" mr="4" />
                                                                <Box flexGrow="1">
                                                                    <Heading color="orange" size="sm">
                                                                        Generate images of tensor
                                                                    </Heading>
                                                                    <Text color="muted" wordBreak="break-all">
                                                                        Caron, B. (2020). Generate images of tensor.
                                                                        brainlife.io.
                                                                        https://doi.org/10.25663/BRAINLIFE.APP.302
                                                                    </Text>
                                                                </Box>
                                                            </Box>
                                                        </CardHeader>
                                                        <CardBody p="0"></CardBody>
                                                    </Card>
                                                    <Card mb="4">
                                                        <CardHeader p="4">
                                                            <Box display="flex" alignItems="center">
                                                                <Avatar size="sm" mr="4" />
                                                                <Box flexGrow="1">
                                                                    <Heading color="orange" size="sm">
                                                                        Convert assignments from structural connectivity
                                                                        to wmc datatype
                                                                    </Heading>
                                                                    <Text color="muted" wordBreak="break-all">
                                                                        Caron, B. (2023). Convert assignments from
                                                                        structural connectivity to wmc datatype.
                                                                        brainlife.io.
                                                                        https://doi.org/10.25663/BRAINLIFE.APP.766
                                                                    </Text>
                                                                </Box>
                                                            </Box>
                                                        </CardHeader>
                                                        <CardBody p="0"></CardBody>
                                                    </Card>
                                                    <Card mb="4">
                                                        <CardHeader p="4">
                                                            <Box display="flex" alignItems="center">
                                                                <Avatar size="sm" mr="4" />
                                                                <Box flexGrow="1">
                                                                    <Heading color="orange" size="sm">
                                                                        Tractography quality check
                                                                    </Heading>
                                                                    <Text color="muted" wordBreak="break-all">
                                                                        Caron, B., Pestilli, F., Berto, G., & Team, T.
                                                                        B. (2019). Tractography quality check.
                                                                        brainlife.io.
                                                                        https://doi.org/10.25663/BRAINLIFE.APP.189
                                                                    </Text>
                                                                </Box>
                                                            </Box>
                                                        </CardHeader>
                                                        <CardBody p="0"></CardBody>
                                                    </Card>
                                                    <Card mb="4">
                                                        <CardHeader p="4">
                                                            <Box display="flex" alignItems="center">
                                                                <Avatar size="sm" mr="4" />
                                                                <Box flexGrow="1">
                                                                    <Heading color="orange" size="sm">
                                                                        Track Density Masks
                                                                    </Heading>
                                                                    <Text color="muted" wordBreak="break-all">
                                                                        Bullock, D. (2021). Track Density Masks.
                                                                        brainlife.io.
                                                                        https://doi.org/10.25663/BRAINLIFE.APP.498
                                                                    </Text>
                                                                </Box>
                                                            </Box>
                                                        </CardHeader>
                                                        <CardBody p="0"></CardBody>
                                                    </Card>
                                                </Box>
                                            </Box>
                                            <Box mb="6">
                                                <Heading color="primary" size="md">
                                                    Analysis
                                                </Heading>
                                                <Text color="muted">
                                                    The following jupyter notebook implements the post-processing and
                                                    analysis step.
                                                </Text>
                                                <Box mt="2">
                                                    <Card>
                                                        {/* <CardHeader>
                                                            <Heading></Heading>
                                                        </CardHeader> */}
                                                        <CardBody>
                                                            <Box>
                                                                <Code w="100%" p="4" mb="4">
                                                                    import warnings
                                                                    <br />
                                                                    warnings.filterwarnings('ignore')
                                                                </Code>
                                                                <Code p="4" w="100%" mb="4">
                                                                    import os,sys
                                                                    <br />
                                                                    import pandas as pd
                                                                    <br />
                                                                    import pybrainlife as pbl
                                                                    <br />
                                                                    from pybrainlife.data.collect import collect_data
                                                                    <br />
                                                                    from pybrainlife.data.collect import
                                                                    collect_subject_data import
                                                                    pybrainlife.data.manipulate as pybldm
                                                                    <br />
                                                                    import pybrainlife.vis.plots as pyblvp
                                                                    <br />
                                                                    import matplotlib.pyplot as plt
                                                                    <br />
                                                                    import matplotlib.colors as mcolors
                                                                    <br />
                                                                    import seaborn as sns
                                                                    <br />
                                                                    import numpy as np
                                                                    <br />
                                                                    import random from scipy.stats import ttest_ind
                                                                    <br />
                                                                </Code>
                                                                <Code w="100%" h="10vh" p="4">
                                                                    ...more embedded jupyter notebook stuff
                                                                </Code>
                                                            </Box>
                                                        </CardBody>
                                                    </Card>
                                                </Box>
                                            </Box>
                                        </Box>
                                    </AccordionPanel>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </Box>
                    <Box w="238px" minW="240px" ml={4}>
                        <Box position="sticky" top={4}>
                            <Tabs index={1} orientation="vertical" variant="line">
                                <TabList>
                                    <Tab display="flex" justifyContent="flex-start" py={4}>
                                        <Heading size="sm" textAlign="start">
                                            RELEASE 1
                                        </Heading>
                                    </Tab>
                                    <Tab display="flex" justifyContent="flex-start">
                                        <Heading ml="6" size="xs" textAlign="start">
                                            Data
                                        </Heading>
                                    </Tab>
                                    <Tab display="flex" justifyContent="flex-start">
                                        <Heading ml="6" size="xs" textAlign="start">
                                            Preprocessing
                                        </Heading>
                                    </Tab>
                                    <Tab display="flex" justifyContent="flex-start">
                                        <Heading ml="6" size="xs" textAlign="start">
                                            Analysis
                                        </Heading>
                                    </Tab>
                                    <Tab display="flex" justifyContent="flex-start" py={4}>
                                        <Heading size="sm" textAlign="start">
                                            RELEASE 2
                                        </Heading>
                                    </Tab>
                                    <Tab display="flex" justifyContent="flex-start">
                                        <Heading ml="6" size="xs" textAlign="start">
                                            Data
                                        </Heading>
                                    </Tab>
                                    <Tab display="flex" justifyContent="flex-start">
                                        <Heading ml="6" size="xs" textAlign="start">
                                            Preprocessing
                                        </Heading>
                                    </Tab>
                                    <Tab display="flex" justifyContent="flex-start">
                                        <Heading ml="6" size="xs" textAlign="start">
                                            Analysis
                                        </Heading>
                                    </Tab>
                                </TabList>
                            </Tabs>
                            <Box my={5}>
                                <Box>
                                    <Heading size="xs" mb={2}>
                                        Admins
                                    </Heading>
                                    <Box>
                                        {/* <TooltipAvatar
                                            size="xs"
                                            margin="2px"
                                            tooltipTitle="Brad Caron"
                                            name="Brad caron"
                                        />
                                        <TooltipAvatar
                                            size="xs"
                                            margin="2px"
                                            tooltipTitle="Anibal Solon Heinsfeld"
                                            name="Anibal Solon Heinsfeld"
                                        />
                                        <TooltipAvatar
                                            size="xs"
                                            margin="2px"
                                            tooltipTitle="Franco Pestilli"
                                            name="Franco Pestilli"
                                        /> */}
                                    </Box>
                                </Box>
                                <Box>
                                    <Heading size="xs" my={2}>
                                        Members
                                    </Heading>
                                    <Box>
                                        {false ? (
                                            // <TooltipAvatar
                                            //     size="xs"
                                            //     margin="2px"
                                            //     tooltipTitle="Zoha Arif"
                                            //     name="Zoha Arif"
                                            // />
                                            <></>
                                        ) : (
                                            <Text fontSize="sm" color="warning">
                                                No members
                                            </Text>
                                        )}
                                    </Box>
                                </Box>
                                <Box>
                                    <Heading size="xs" my={2}>
                                        Guests
                                    </Heading>
                                    <Box>
                                        {false ? (
                                            <></>
                                        ) : (
                                            // <TooltipAvatar
                                            //     size="xs"
                                            //     margin="2px"
                                            //     tooltipTitle="Zoha Arif"
                                            //     name="Zoha Arif"
                                            // />
                                            <Text fontSize="sm" color="warning">
                                                No guests
                                            </Text>
                                        )}
                                    </Box>
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectPublication;
