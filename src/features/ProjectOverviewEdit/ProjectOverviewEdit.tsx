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
import AppRoutesStyles from '@/AppRoutes.styles';
import useGetProjectById from '@hooks/useGetProjectById';
import EditProjectDetails from '@features/ProjectOverviewEdit/components/EditProjectDetails';
import EditProjectPermissions from '@features/ProjectOverviewEdit/components/EditProjectPermissions';
import { Construction } from 'lucide-react';

function ProjectOverviewEdit() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading, isError } = useGetProjectById(projectId);

    if (isLoading) {
        return (
            <Box margin={AppRoutesStyles.margin}>
                <Skeleton mb="2" h="80px" />
                <Skeleton mb="2" h="80px" />
                <Skeleton mb="2" h="80px" />
                <Skeleton mb="2" h="80px" />
            </Box>
        );
    }

    if (isError) {
        return (
            <Box margin={AppRoutesStyles.margin}>
                <Text color="error">There was an error</Text>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin}>
            <Breadcrumb position="sticky" top="0" bgColor="currBgColor" py="4" mb={2} zIndex={999}>
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to="/projects">
                        Projects
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <Text color="primary" as={Link} to={`/projects/${projectId}`}>
                        {data?.name}
                    </Text>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <Text color="secondary">Edit</Text>
                </BreadcrumbItem>
            </Breadcrumb>
            <Box mb="16">
                <Accordion allowMultiple>
                    <AccordionItem>
                        <AccordionButton py={4}>
                            <Box flexGrow={1} textAlign="start">
                                <Heading size="md" color="primary">
                                    Details
                                </Heading>
                                <Text color="muted">Edit name, description, project avatar, and readme</Text>
                            </Box>
                            <AccordionIcon />
                        </AccordionButton>
                        <AccordionPanel bgColor="gray.50">
                            <EditProjectDetails />
                        </AccordionPanel>
                    </AccordionItem>
                    <AccordionItem>
                        <AccordionButton py={4}>
                            <Box flexGrow={1} textAlign="start">
                                <Heading size="md" color="primary">
                                    Permissions
                                </Heading>
                                <Text color="muted">
                                    Edit access, project data agreements, and project admins/members/guests
                                </Text>
                            </Box>
                            <AccordionIcon />
                        </AccordionButton>
                        <AccordionPanel bgColor="gray.50">
                            <EditProjectPermissions />
                        </AccordionPanel>
                    </AccordionItem>
                    <AccordionItem isDisabled>
                        <AccordionButton py={4}>
                            <Box flexGrow={1} textAlign="start">
                                <Heading size="md" display="flex" color="primary">
                                    <Construction style={{ marginRight: '10px' }} />
                                    Resource Management
                                </Heading>
                                <Text color="muted">
                                    Add, remove, and manage compute resources for this project. This feature is still
                                    under construction.
                                </Text>
                            </Box>
                        </AccordionButton>
                        <AccordionPanel></AccordionPanel>
                    </AccordionItem>
                </Accordion>
            </Box>
        </Box>
    );
}

export default ProjectOverviewEdit;
