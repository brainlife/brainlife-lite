import { projectQueries } from '@/hooks/projectQueries';
import { resourceQueries } from '@/hooks/resourceQueries';
import CopyButton from '@components/CopyButton/CopyButton';
import { Avatar, Box, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';

function ProjectOverviewAccordionItemCitationsResources() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const resourceIds = (project?.stats?.resources || []).map((resource) => resource.resource_id || '');
    const { data: resourceData, isLoading, isError } = useQuery(resourceQueries.resource.byIds(resourceIds));

    if (isLoading) {
        return (
            <Box>
                <Box display="flex" p="3">
                    <Typography>Resources</Typography>
                </Box>
                <Skeleton height="20px" />
            </Box>
        );
    }

    if (isError) {
        return <Typography color="error">There was an error loading resources</Typography>;
    }

    if ((resourceData?.resources || []).length === 0) {
        return (
            <Typography color="warning" fontSize="sm">
                No resources have been used yet
            </Typography>
        );
    }

    return (
        <Box>
            <Box display="flex" p="3">
                <Typography my={1}>Resources</Typography>
            </Box>
            <Box maxHeight="500px" sx={{ bgcolor: 'grey.100', px: 2 }} style={{ overflowY: 'auto' }}>
                {(resourceData?.resources || []).map((resource) => (
                    <Box key={resource._id} display="flex" my={2} alignItems="center" width="100%">
                        <Avatar sx={{ mr: 2 }} src={resource.avatar} />
                        <Box flexGrow={1}>
                            <Typography>{resource?.name || ''}</Typography>
                            <Typography>{resource?.citation}</Typography>
                        </Box>
                        <Box mx="4">
                            <CopyButton tooltip="Copy citation" textToCopy={resource?.citation || ''} />
                        </Box>
                    </Box>
                ))}
            </Box>
        </Box>
    );
}

export default ProjectOverviewAccordionItemCitationsResources;
