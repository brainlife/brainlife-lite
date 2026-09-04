import { Alert, Box, Button } from '@mui/material';
import { Plus } from 'lucide-react';
import { publicationQueries } from '@/hooks/publicationQueries';
import ProjectPublicationsListItem from '@features/ProjectPublications/components/ProjectPublicationsListItem';
import ProjectPublicationsSkeleton from '@features/ProjectPublications/components/ProjectPublicationsSkeleton';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';

function ProjectPublications() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading, isError } = useQuery(publicationQueries.byProjectId(projectId));

    if (isLoading) {
        return (
            <Box sx={{ my: 2 }}>
                <ProjectPublicationsSkeleton />
            </Box>
        );
    }

    if (isError) {
        return (
            <Alert severity="error" sx={{ my: 2 }}>
                There was an error loading publications, please try again later.
            </Alert>
        );
    }

    return (
        <Box sx={{ mb: 6 }}>
            <Box sx={{ my: 2, display: 'flex', alignItems: 'center' }}>
                <Button
                    component={Link}
                    to="new"
                    variant="contained"
                    size="small"
                    startIcon={<Plus size={18} />}
                    disableElevation
                >
                    New Publication
                </Button>
            </Box>
            {data?.count === 0 && (
                <Alert severity="info" sx={{ my: 2 }}>
                    No publications have been added yet.
                </Alert>
            )}
            {(data?.pubs || []).map((publication) => (
                <ProjectPublicationsListItem key={publication._id} {...publication} />
            ))}
        </Box>
    );
}

export default ProjectPublications;
