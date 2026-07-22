import { publicationQueries } from '@/hooks/publicationQueries';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import { Box, Button, Heading, Skeleton, Text } from '@chakra-ui/react';
import ProjectPublicationEditDetails from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetails';
import ProjectPublicationEditReleases from '@features/ProjectPublicationEdit/components/ProjectPublicationEditReleases';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';

import './ProjectPublicationEdit.pubform2.css';

function ProjectPublicationEdit() {
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data: publication, isLoading, isError } = useQuery(publicationQueries.detail(publicationId));
    const projectId = typeof publication?.project === 'string' ? publication.project : publication?.project?._id;
    const { canEdit, isLoading: privilegesAreLoading } = useProjectPrivileges(projectId);

    if (isError) {
        return <Text color="error">There was an error, please try again later</Text>;
    }

    if (isLoading || privilegesAreLoading || !publication) {
        return (
            <Box className="pubform2-page" mb="6rem">
                <Skeleton mb="2" h="80px" />
                <Skeleton mb="2" h="200px" />
                <Skeleton mb="2" h="200px" />
            </Box>
        );
    }

    if (!canEdit) {
        return <Text color="error">You do not have permission to edit this publication.</Text>;
    }

    const publicationName = publication.name || 'Untitled publication';
    const publicationRouteParam = publication.slug || publication._id || publicationId || '';

    return (
        <Box className="pubform2-page" mb="6rem">
            <header className="pubform2-page-header">
                <div className="pubform2-page-header-text">
                    <div className="pubform2-page-eyebrow">Edit publication</div>
                    <Heading as="h1" size="lg" className="pubform2-page-title">
                        {publicationName}
                    </Heading>
                    <Text className="pubform2-page-subtitle">
                        Update publication details, branding, groups, and releases. Each section saves independently.
                    </Text>
                </div>
                <div className="pubform2-page-actions">
                    <Button
                        as={RouterLink}
                        to={`/publications/${encodeURIComponent(publicationRouteParam)}`}
                        variant="outline"
                        size="sm"
                    >
                        Done editing
                    </Button>
                </div>
            </header>

            <div className="pubform2-sections">
                <ProjectPublicationEditDetails />

                <section className="form-section">
                    <header className="form-section-title">
                        <span className="form-section-title-text">Releases</span>
                        <span className="form-section-description">
                            Legacy release history kept for backward compatibility.
                        </span>
                    </header>
                    <div className="form-section-body">
                        <ProjectPublicationEditReleases />
                    </div>
                </section>
            </div>
        </Box>
    );
}

export default ProjectPublicationEdit;
