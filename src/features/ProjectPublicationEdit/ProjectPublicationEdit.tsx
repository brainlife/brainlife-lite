import { publicationQueries } from '@/hooks/publicationQueries';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import ConfirmationDialog from '@/components/ConfirmationDialog';
import { Box, Button, Heading, Skeleton, Text } from '@chakra-ui/react';
import ProjectPublicationEditDetails, {
    PublicationEditorDetailsSection,
} from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetails';
import ProjectPublicationEditReleases from '@features/ProjectPublicationEdit/components/ProjectPublicationEditReleases';
import { GroupEditorPanel } from '@features/ProjectPublication/components/Pub2FieldsEditor';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Database, FileText, History, Images, Layers3, Palette, Settings2, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';

import './ProjectPublicationEdit.pubform2.css';

type PublicationEditorSection = PublicationEditorDetailsSection | 'releases';

const EDITOR_SECTIONS: Array<{
    value: PublicationEditorSection;
    label: string;
    description: string;
    icon: typeof BookOpen;
}> = [
    { value: 'publication', label: 'Publication', description: 'Details & credits', icon: BookOpen },
    { value: 'appearance', label: 'Appearance', description: 'URL & banner', icon: Palette },
    { value: 'groups', label: 'Groups', description: 'People, data & media', icon: Layers3 },
    { value: 'releases', label: 'Releases', description: 'Published versions', icon: History },
];

const GROUP_PANELS: Array<{ value: GroupEditorPanel; label: string; icon: typeof FileText }> = [
    { value: 'overview', label: 'Overview', icon: FileText },
    { value: 'people', label: 'People', icon: Users },
    { value: 'data', label: 'Data', icon: Database },
    { value: 'media', label: 'Media', icon: Images },
];

function ProjectPublicationEdit() {
    const { publicationId } = useParams<{ publicationId: string }>();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { data: publication, isLoading, isError } = useQuery(publicationQueries.detail(publicationId));
    const [groupNavigationItems, setGroupNavigationItems] = useState(publication?.groups || []);
    const [hasUnsavedDraft, setHasUnsavedDraft] = useState(false);
    const [pendingNavigation, setPendingNavigation] = useState<
        { type: 'section'; section: PublicationEditorSection } | { type: 'publication' } | null
    >(null);
    const projectId = typeof publication?.project === 'string' ? publication.project : publication?.project?._id;
    const { canEdit, isLoading: privilegesAreLoading } = useProjectPrivileges(projectId);

    useEffect(() => {
        setGroupNavigationItems(publication?.groups || []);
    }, [publication]);

    useEffect(() => {
        if (!hasUnsavedDraft) return;
        const preventUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = '';
        };
        window.addEventListener('beforeunload', preventUnload);
        return () => window.removeEventListener('beforeunload', preventUnload);
    }, [hasUnsavedDraft]);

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
    const requestedGroupIndex = Number.parseInt(searchParams.get('group') || '', 10);
    const selectedGroupIndex = Number.isNaN(requestedGroupIndex) ? 0 : Math.max(requestedGroupIndex, 0);
    const requestedGroupPanel = searchParams.get('panel');
    const selectedGroupPanel: GroupEditorPanel =
        requestedGroupPanel === 'manage' || GROUP_PANELS.some((panel) => panel.value === requestedGroupPanel)
            ? (requestedGroupPanel as GroupEditorPanel)
            : 'overview';

    const selectSection = (section: PublicationEditorSection) => {
        const nextParams = new URLSearchParams(searchParams);
        if (section === 'publication') nextParams.delete('section');
        else nextParams.set('section', section);
        if (section !== 'groups') {
            nextParams.delete('group');
            nextParams.delete('panel');
        }
        setSearchParams(nextParams, { replace: true });
    };

    const requestSection = (section: PublicationEditorSection) => {
        if (section === activeSection) return;
        if (hasUnsavedDraft) {
            setPendingNavigation({ type: 'section', section });
            return;
        }
        selectSection(section);
    };

    const requestPublicationView = () => {
        if (hasUnsavedDraft) {
            setPendingNavigation({ type: 'publication' });
            return;
        }
        navigate(`/publications/${encodeURIComponent(publicationRouteParam)}`);
    };

    const handlePendingNavigation = (discardChanges: boolean) => {
        const destination = pendingNavigation;
        setPendingNavigation(null);
        if (!discardChanges || !destination) return;
        setHasUnsavedDraft(false);
        if (destination.type === 'section') selectSection(destination.section);
        else navigate(`/publications/${encodeURIComponent(publicationRouteParam)}`);
    };

    const selectGroup = (groupIndex: number) => {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.set('section', 'groups');
        nextParams.set('group', String(groupIndex));
        nextParams.set('panel', 'overview');
        setSearchParams(nextParams, { replace: true });
    };

    const selectManageGroups = () => {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.set('section', 'groups');
        nextParams.delete('group');
        nextParams.set('panel', 'manage');
        setSearchParams(nextParams, { replace: true });
    };

    const selectGroupPanel = (panel: GroupEditorPanel) => {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.set('section', 'groups');
        nextParams.set('group', String(selectedGroupIndex));
        nextParams.set('panel', panel);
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
                </div>
                <div className="pubform2-page-actions">
                    <Button variant="outline" size="sm" onClick={requestPublicationView}>
                        View publication
                    </Button>
                </div>
            </header>

            <div className="pubform2-editor-layout">
                <nav className="pubform2-page-nav" aria-label="Publication editor sections">
                    {EDITOR_SECTIONS.map((section) => {
                        const Icon = section.icon;
                        return (
                            <div className="pubform2-page-nav-branch" key={section.value}>
                                <button
                                    type="button"
                                    className={`pubform2-page-nav-item${activeSection === section.value ? ' is-active' : ''}`}
                                    aria-current={activeSection === section.value ? 'page' : undefined}
                                    onClick={() => requestSection(section.value)}
                                >
                                    <Icon size={17} aria-hidden="true" />
                                    <span>
                                        <strong>{section.label}</strong>
                                        <small>{section.description}</small>
                                    </span>
                                </button>

                                {section.value === 'groups' && activeSection === 'groups' && (
                                    <div className="pubform2-group-nav" aria-label="Publication groups">
                                        <button
                                            type="button"
                                            className={`pubform2-group-manage-nav-item${selectedGroupPanel === 'manage' ? ' is-active' : ''}`}
                                            aria-current={selectedGroupPanel === 'manage' ? 'page' : undefined}
                                            onClick={selectManageGroups}
                                        >
                                            <Settings2 size={14} aria-hidden="true" />
                                            <strong>Manage groups</strong>
                                        </button>
                                        {groupNavigationItems.map((group, groupIndex) => (
                                            <div className="pubform2-group-nav-branch" key={group._id || groupIndex}>
                                                <button
                                                    type="button"
                                                    className={`pubform2-group-nav-item${selectedGroupPanel !== 'manage' && selectedGroupIndex === groupIndex ? ' is-active' : ''}`}
                                                    aria-current={
                                                        selectedGroupPanel !== 'manage' &&
                                                        selectedGroupIndex === groupIndex
                                                            ? 'true'
                                                            : undefined
                                                    }
                                                    onClick={() => selectGroup(groupIndex)}
                                                >
                                                    <span>{groupIndex + 1}</span>
                                                    <strong>{group.name || 'Untitled group'}</strong>
                                                </button>

                                                {selectedGroupPanel !== 'manage' &&
                                                    selectedGroupIndex === groupIndex && (
                                                        <div className="pubform2-group-panel-nav" role="tablist">
                                                            {GROUP_PANELS.map((panel) => {
                                                                const PanelIcon = panel.icon;
                                                                return (
                                                                    <button
                                                                        key={panel.value}
                                                                        type="button"
                                                                        role="tab"
                                                                        aria-selected={
                                                                            selectedGroupPanel === panel.value
                                                                        }
                                                                        className={`pubform2-group-panel-nav-item${selectedGroupPanel === panel.value ? ' is-active' : ''}`}
                                                                        onClick={() => selectGroupPanel(panel.value)}
                                                                    >
                                                                        <PanelIcon size={13} aria-hidden="true" />
                                                                        {panel.label}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    )}
                                            </div>
                                        ))}
                                        {groupNavigationItems.length === 0 && (
                                            <div className="pubform2-group-nav-empty">No groups yet</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </nav>

                <main className="pubform2-sections">
                    {activeSection !== 'releases' ? (
                        <ProjectPublicationEditDetails
                            section={activeSection}
                            selectedGroupIndex={selectedGroupIndex}
                            onSelectedGroupIndexChange={selectGroup}
                            selectedGroupPanel={selectedGroupPanel}
                            onSelectedGroupPanelChange={selectGroupPanel}
                            onGroupsChange={setGroupNavigationItems}
                            onDirtyChange={setHasUnsavedDraft}
                        />
                    ) : (
                        <section className="form-section">
                            <header className="form-section-title">
                                <span className="form-section-title-text">Releases</span>
                                <span className="form-section-description">
                                    Manage published versions and archived data.
                                </span>
                            </header>
                            <div className="form-section-body">
                                <ProjectPublicationEditReleases />
                            </div>
                        </section>
                    )}
                </main>
            </div>
            <ConfirmationDialog
                title="Discard unsaved changes?"
                isOpen={pendingNavigation !== null}
                modalContent="Your changes in this section have not been saved."
                okButtonText="Discard changes"
                onClose={handlePendingNavigation}
            />
        </Box>
    );
}

export default ProjectPublicationEdit;
