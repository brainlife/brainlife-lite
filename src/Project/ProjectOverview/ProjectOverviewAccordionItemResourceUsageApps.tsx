import { Avatar, Box, Heading, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import Citation from '../../components/Citation';
import CitationCopyButton from '../../components/CitationCopyButton';
import useGetProjectById from '../../hooks/useGetProjectById';

function ProjectOverviewAccordionItemResourceUsageApps() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);

    const appsUsedToGenerateData = useMemo(() => {
        return data?.stats?.apps || [];
    }, [data]);

    if (appsUsedToGenerateData.length === 0) {
        return (
            <Text color="warning" fontSize="sm">
                No apps have been used yet
            </Text>
        );
    }

    return (
        <Box>
            <Box display="flex" p="3" bgColor="primary.50">
                <Heading size="xs" color="muted">
                    Apps
                </Heading>
            </Box>
            <Box maxH={`${70 * 5}px`} overflowY="auto">
                {appsUsedToGenerateData.map(({ app }) => (
                    <Box key={app._id} display="flex" my={3} alignItems="center" justifyContent="space-between">
                        <Avatar mr="4" size="sm" src={app.avatar} />
                        <Box flexGrow={1}>
                            <Heading size="sm" color="secondary">
                                {app?.name || ''}
                            </Heading>
                            <Citation doi={app?.doi} />
                        </Box>
                        {/* this width is needed to stop overflow */}
                        <Box w="40px" minW="40px">
                            <CitationCopyButton doi={app?.doi} />
                        </Box>
                    </Box>
                ))}
            </Box>
        </Box>
    );
}

export default ProjectOverviewAccordionItemResourceUsageApps;
