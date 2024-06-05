import { Avatar, Box, Heading, IconButton, Skeleton, Text, Tooltip } from '@chakra-ui/react';
import { CopyIcon } from 'lucide-react';
import { useParams } from 'react-router-dom';
import useGetProjectById from '../../hooks/useGetProjectById';
import useGetResourcesByIds from '../../hooks/useGetResourcesByIds';
import CopyButton from '../../components/CopyButton';

function ProjectOverviewAccordionItemResourceUsageApps() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useGetProjectById(projectId);
    const resourceIds = (project?.stats?.resources || []).map((resource) => resource.resource_id || '');
    const { data: resourceData, isLoading, isError } = useGetResourcesByIds(resourceIds);

    if (isLoading) {
        return (
            <Box>
                <Heading size="xs" color="muted">
                    Resources
                </Heading>
                <Skeleton h="20px" />
            </Box>
        );
    }

    if (isError) {
        return <Text color="error">There was an error loading resources</Text>;
    }

    if ((resourceData?.resources || []).length === 0) {
        return (
            <Text color="warning" fontSize="sm">
                No resources have been used yet
            </Text>
        );
    }

    console.log({ resourceData });

    return (
        <Box>
            <Heading size="xs" color="muted">
                Resources
            </Heading>
            <Box maxH={`${70 * 5}px`} overflowY="auto">
                {(resourceData?.resources || []).map((resource) => (
                    <Box key={resource._id} display="flex" my={3} alignItems="center">
                        <Avatar mr="4" size="sm" src={resource.avatar} />
                        <Box flexGrow={1}>
                            <Heading size="sm" color="secondary">
                                {resource?.name || ''}
                            </Heading>
                            <Text>{resource?.citation}</Text>
                        </Box>
                        {/* this width is needed to stop overflow */}
                        <Box w="40px">
                            <CopyButton tooltip="Copy citation" textToCopy={resource?.citation || ''} />
                        </Box>
                    </Box>
                ))}
            </Box>
        </Box>
    );
}

export default ProjectOverviewAccordionItemResourceUsageApps;
