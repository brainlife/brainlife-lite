import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Box,
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    Heading,
    Skeleton,
    Text,
} from '@chakra-ui/react';
import { Link, useParams } from 'react-router-dom';
import useGetProjectById from '@hooks/useGetProjectById';
import useGetPublicationById from '@hooks/useGetPublicationById';
import ProjectPublicationEditDetails from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetails';
import ProjectPublicationEditReleases from '@features/ProjectPublicationEdit/components/ProjectPublicationEditReleases';

function ProjectPublicationEdit() {
    const { publicationId, projectId } = useParams<{ projectId: string; publicationId: string }>();
    const { data } = useGetProjectById(projectId);
    const { data: publication, isLoading, isError } = useGetPublicationById(publicationId);

    if (isError) {
        return <Text color="error">There was an error, please try again later</Text>;
    }

    if (isLoading) {
        return (
            <Box>
                <Skeleton mb="2" h="80px" />
                <Skeleton mb="2" h="80px" />
            </Box>
        );
    }

    return (
        <Box mb="10rem">
            <Box position="sticky" top="0" bgColor="currBgColor" py="4" zIndex="999">
                <Breadcrumb>
                    <BreadcrumbItem>
                        <BreadcrumbLink color="primary" as={Link} to="/projects">
                            Projects
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbItem>
                        <BreadcrumbLink color="primary" as={Link} to={`/projects/${projectId}/publications`}>
                            <Text color="primary">{data?.name}</Text>
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbItem>
                        <BreadcrumbLink
                            color="primary"
                            as={Link}
                            to={`/projects/${projectId}/publications/${publication?._id}`}
                        >
                            <Text color="primary">{publication?.name}</Text>
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbItem>
                        <Text color="secondary">Edit</Text>
                    </BreadcrumbItem>
                </Breadcrumb>
            </Box>
            <Box>
                <Heading color="primary" size="md" mb="4">
                    Edit Publication
                </Heading>
            </Box>

            <Box mb="16">
                <Accordion allowMultiple defaultIndex={[1]}>
                    <AccordionItem>
                        <AccordionButton py={4}>
                            <Box flexGrow={1} textAlign="start">
                                <Heading size="md" color="primary">
                                    Details
                                </Heading>
                                <Text color="muted">
                                    Edit name, description, license, funding sources, authors/contributors, readme, and
                                    tags
                                </Text>
                            </Box>
                            <AccordionIcon />
                        </AccordionButton>
                        <AccordionPanel bgColor="gray.50">
                            <ProjectPublicationEditDetails />
                        </AccordionPanel>
                    </AccordionItem>
                    <AccordionItem>
                        <AccordionButton py={4}>
                            <Box flexGrow={1} textAlign="start">
                                <Heading size="md" color="primary">
                                    Releases
                                </Heading>
                                <Text color="muted">
                                    List data objects that you would like to include in your publication, as well as any
                                    group analysis notebooks.
                                </Text>
                            </Box>
                            <AccordionIcon />
                        </AccordionButton>
                        <AccordionPanel bgColor="gray.50">
                            <ProjectPublicationEditReleases />
                        </AccordionPanel>
                    </AccordionItem>
                </Accordion>
            </Box>
        </Box>
    );
}

export default ProjectPublicationEdit;
