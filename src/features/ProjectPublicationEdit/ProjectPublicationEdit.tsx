import { publicationQueries } from '@/hooks/publicationQueries';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import { Box, Button, Heading, Skeleton, Text } from '@chakra-ui/react';
import ProjectPublicationEditDetails, {
    PublicationEditorDetailsSection,
} from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetails';
import ProjectPublicationEditReleases from '@features/ProjectPublicationEdit/components/ProjectPublicationEditReleases';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, History, Layers3, Palette } from 'lucide-react';
import { Link as RouterLink, useParams, useSearchParams } from 'react-router-dom';

import './ProjectPublicationEdit.pubform2.css';

type PublicationEditorSection = PublicationEditorDetailsSection | 'releases';

const EDITOR_SECTIONS: Array<{
    value: PublicationEditorSection;
    label: string;
    description: string;
    icon: typeof BookOpen;
}> = [
    { value: 'publication', label: 'Publication', description: 'Identity and credits', icon: BookOpen },
    { value: 'appearance', label: 'Appearance', description: 'URL and branding', icon: Palette },
    { value: 'groups', label: 'Groups', description: 'Data and media', icon: Layers3 },
    { value: 'releases', label: 'Releases', description: 'Legacy history', icon: History },
];

function ProjectPublicationEdit() {
    const { publicationId } = useParams<{ publicationId: string }>();
    const [searchParams, setSearchParams] = useSearchParams();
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
    const requestedSection = searchParams.get('section');
    const activeSection: PublicationEditorSection = EDITOR_SECTIONS.some(
        (section) => section.value === requestedSection
    )
        ? (requestedSection as PublicationEditorSection)
        : 'publication';

    const selectSection = (section: PublicationEditorSection) => {
        const nextParams = new URLSearchParams(searchParams);
        if (section === 'publication') nextParams.delete('section');
        else nextParams.set('section', section);
        setSearchParams(nextParams, { replace: true });
    };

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

            <div className="pubform2-editor-layout">
                <nav className="pubform2-page-nav" aria-label="Publication editor sections">
                    {EDITOR_SECTIONS.map((section) => {
                        const Icon = section.icon;
                        return (
                            <button
                                key={section.value}
                                type="button"
                                className={`pubform2-page-nav-item${activeSection === section.value ? ' is-active' : ''}`}
                                aria-current={activeSection === section.value ? 'page' : undefined}
                                onClick={() => selectSection(section.value)}
                            >
                                <Icon size={17} aria-hidden="true" />
                                <span>
                                    <strong>{section.label}</strong>
                                    <small>{section.description}</small>
                                </span>
                            </button>
                        );
                    })}
                </nav>

                <main className="pubform2-sections">
                    {activeSection !== 'releases' ? (
                        <ProjectPublicationEditDetails section={activeSection} />
                    ) : (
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
                    )}
                </main>
            </div>
        </Box>
    );
}

export default ProjectPublicationEdit;
