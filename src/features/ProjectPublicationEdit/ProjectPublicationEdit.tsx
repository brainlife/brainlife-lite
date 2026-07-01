import BreadcrumbsChakra from '@/components/BreadcrumbsChakra';
import { projectQueries } from '@/hooks/projectQueries';
import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Box,
    Heading,
    Skeleton,
    Text,
} from '@chakra-ui/react';
import ProjectPublicationEditDetails from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetails';
import ProjectPublicationEditReleases from '@features/ProjectPublicationEdit/components/ProjectPublicationEditReleases';
import { publicationQueries } from '@/hooks/publicationQueries';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';

function ProjectPublicationEdit() {
    const { publicationId, projectId } = useParams<{ projectId: string; publicationId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { data: publication, isLoading, isError } = useQuery(publicationQueries.detail(publicationId));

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
            <BreadcrumbsChakra
                mb="4"
                breadcrumbItems={[
                    { name: 'Projects', path: '/projects' },
                    { name: data?.name, path: `/projects/${projectId}/publications` },
                    { name: publication?.name, path: `/projects/${projectId}/publications/${publication?._id}` },
                    { name: 'Edit' },
                ]}
            />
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
                        <AccordionPanel>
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
                        <AccordionPanel>
                            <ProjectPublicationEditReleases />
                        </AccordionPanel>
                    </AccordionItem>
                </Accordion>
            </Box>
        </Box>
    );
}

export default ProjectPublicationEdit;
