import BreadcrumbsChakra from '@/components/BreadcrumbsChakra';
import EditProjectPermissionsLegacy from '@/features/ProjectOverviewEdit/components/EditProjectPermissionsLegacy';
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
import EditProjectDetails from '@features/ProjectOverviewEdit/components/EditProjectDetails';
import { useQuery } from '@tanstack/react-query';
import { Construction } from 'lucide-react';
import { useParams } from 'react-router-dom';

function ProjectOverviewEdit() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading, isError } = useQuery(projectQueries.detail(projectId));

    if (isLoading) {
        return (
            <Box>
                <Skeleton mb="2" h="80px" />
                <Skeleton mb="2" h="80px" />
                <Skeleton mb="2" h="80px" />
                <Skeleton mb="2" h="80px" />
            </Box>
        );
    }

    if (isError) {
        return (
            <Box>
                <Text color="error">There was an error</Text>
            </Box>
        );
    }

    return (
        <Box>
            <BreadcrumbsChakra
                breadcrumbItems={[
                    { name: 'Projects', path: '/projects' },
                    { name: data?.name || '', path: `/projects/${projectId}` },
                    { name: 'Edit' },
                ]}
            />
            <Heading mt={'2'} size="md" color="primary" mb="4">
                Edit Project
            </Heading>
            <Box mb="16">
                <Accordion allowMultiple>
                    <AccordionItem>
                        <AccordionButton py={4}>
                            <Box flexGrow={1} textAlign="start">
                                <Heading size="md" color="primary.500">
                                    Details
                                </Heading>
                                <Text color="muted">Edit name, description, project avatar, and readme</Text>
                            </Box>
                            <AccordionIcon />
                        </AccordionButton>
                        <AccordionPanel bgColor="currBgColor">
                            <EditProjectDetails />
                        </AccordionPanel>
                    </AccordionItem>
                    <AccordionItem>
                        <AccordionButton py={4}>
                            <Box flexGrow={1} textAlign="start">
                                <Heading size="md" color="primary.500">
                                    Permissions
                                </Heading>
                                <Text color="muted">
                                    Edit access, project data agreements, and project admins/members/guests
                                </Text>
                            </Box>
                            <AccordionIcon />
                        </AccordionButton>
                        <AccordionPanel>
                            <EditProjectPermissionsLegacy />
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
