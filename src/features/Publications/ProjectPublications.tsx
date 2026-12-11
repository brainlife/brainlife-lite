import { Alert, Box, Button } from '@mui/material';
import { Plus } from 'lucide-react';
import { publicationQueries } from '@/domains/publication/publicationQueries';
import NewPublicationModal from '@features/Publications/components/NewPublicationModal';
import ProjectPublicationsListItem from '@features/Publications/components/ProjectPublicationsListItem';
import ProjectPublicationsSkeleton from '@features/Publications/components/ProjectPublicationsSkeleton';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

function ProjectPublications() {
    const { projectId } = useParams<{ projectId: string }>();
    const [isNewPublicationModalOpen, setIsNewPublicationModalOpen] = useState(false);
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
            <Box sx={{ width: '100%', justifyContent: 'flex-end', display: 'flex', mb: 1 }}>
                <Button
                    onClick={() => setIsNewPublicationModalOpen(true)}
                    variant="contained"
                    startIcon={<Plus size={18} />}
                >
                    Publication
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
            <NewPublicationModal
                isOpen={isNewPublicationModalOpen}
                onClose={() => setIsNewPublicationModalOpen(false)}
                projectId={projectId}
            />
        </Box>
    );
}

export default ProjectPublications;
