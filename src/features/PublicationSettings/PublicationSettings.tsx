import { useAuth } from '@/app/AuthContext';
import Breadcrumbs from '@/ui/Breadcrumbs';
import EditFormContainer from '@/ui/Layout/EditFormContainer';
import Page from '@/ui/Layout/Page';
import useEditFormSection from '@/ui/Layout/useEditFormSection';
import Tabs from '@/ui/Tabs';
import usePublicationEdit, { PublicationEditorSection } from '@/features/PublicationSettings/hooks/usePublicationEdit';
import { publicationQueries } from '@/domains/publication/publicationQueries';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import PublicationSettingsAppearance from '@/features/PublicationSettings/components/PublicationSettingsAppearance';
import PublicationSettingsDetails from '@/features/PublicationSettings/components/PublicationSettingsDetails';
import PublicationSettingsGroups from '@/features/PublicationSettings/components/PublicationSettingsGroups';
import PublicationSettingsReleases from '@/features/PublicationSettings/components/PublicationSettingsReleases';
import { Button, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';

import './PublicationSettings.pubform2.css';

const VALID_SECTIONS: PublicationEditorSection[] = ['details', 'appearance', 'groups', 'releases'];

function PublicationSettings() {
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data: publication, isLoading, isError } = useQuery(publicationQueries.detail(publicationId));
    const { activeSection, handleSectionChange } = useEditFormSection(VALID_SECTIONS, 'details');
    const editForm = usePublicationEdit(publication, activeSection);
    const projectId = typeof publication?.project === 'string' ? publication.project : publication?.project?._id;
    const { auth } = useAuth();
    const { canEdit, isLoading: privilegesAreLoading } = useProjectPrivileges(projectId, auth.payload.sub?.toString());

    if (isError) {
        return (
            <Page>
                <Typography color="error" variant="body2">
                    There was an error loading this publication.
                </Typography>
                <Button component={RouterLink} to="/publications?scope=mine" size="small" sx={{ mt: 1 }}>
                    Back to Publications
                </Button>
            </Page>
        );
    }

    if (isLoading || privilegesAreLoading || !publication || !editForm) {
        return (
            <Page>
                <Skeleton height={24} width={240} sx={{ mb: 2 }} />
                <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 1 }} />
            </Page>
        );
    }

    const publicationName = publication.name || 'Untitled publication';
    const publicationRouteParam = publication.slug || publication._id || publicationId || '';
    const publicationPath = `/publications/${encodeURIComponent(publicationRouteParam)}`;

    if (!canEdit) {
        return (
            <Page>
                <Breadcrumbs
                    breadcrumbs={[
                        { name: 'Publications', path: '/publications?scope=mine' },
                        { name: publicationName, path: publicationPath },
                        { name: 'Settings' },
                    ]}
                    sx={{ mb: 2 }}
                />
                <Typography color="error" variant="body2">
                    You do not have permission to edit this publication.
                </Typography>
            </Page>
        );
    }

    return (
        <Page fillViewport sx={{ paddingBottom: '0 !important' }}>
            <Breadcrumbs
                breadcrumbs={[
                    { name: 'Publications', path: '/publications?scope=mine' },
                    { name: publicationName, path: publicationPath },
                    { name: 'Edit' },
                ]}
                sx={{ mb: 2 }}
            />
            <EditFormContainer
                tabs={
                    <Tabs
                        tabs={[
                            { label: 'Details', value: 'details' },
                            { label: 'Appearance', value: 'appearance' },
                            { label: `Groups (${publication.groups?.length ?? 0})`, value: 'groups' },
                            { label: `Releases (${publication.releases?.length ?? 0})`, value: 'releases' },
                        ]}
                        value={activeSection}
                        onChange={handleSectionChange}
                    />
                }
                onCancel={editForm.handleCancel}
                onSubmit={editForm.handleSubmit}
                isSubmitting={editForm.isSubmitting}
                submitDisabled={!editForm.isDirty || editForm.detailsSaveIsBlocked}
                submitLabel="Save Changes"
            >
                <div
                    className="pubform2-page"
                    style={{
                        display: 'flex',
                        gap: 8,
                        flexDirection: 'column',
                    }}
                >
                    {activeSection === 'details' && (
                        <PublicationSettingsDetails
                            publication={editForm.draft}
                            onPublicationChange={editForm.updatePublication}
                        />
                    )}
                    {activeSection === 'appearance' && (
                        <PublicationSettingsAppearance
                            publication={editForm.draft}
                            onPublicationChange={editForm.updatePublication}
                            slugError={editForm.slugError}
                            onClearSlugError={editForm.clearSlugError}
                        />
                    )}
                    {activeSection === 'groups' && (
                        <PublicationSettingsGroups
                            publication={editForm.draft}
                            onPublicationChange={editForm.updatePublication}
                        />
                    )}
                    {activeSection === 'releases' && (
                        <PublicationSettingsReleases
                            publication={editForm.draft}
                            onPublicationChange={editForm.updatePublication}
                        />
                    )}
                </div>
            </EditFormContainer>
        </Page>
    );
}

export default PublicationSettings;
