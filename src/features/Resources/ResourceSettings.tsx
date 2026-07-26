import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import EditFormContainer from '@/components/EditForm/EditFormContainer';
import { editFormPagePaddingSx } from '@/components/EditForm/editFormPage.styles';
import useEditFormSection from '@/components/EditForm/useEditFormSection';
import { resourceQueries } from '@/hooks/resourceQueries';
import { Box, Button, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';
import ResourcePageSkeleton from './components/ResourcePageSkeleton';
import ResourceSettingsApps from './components/ResourceSettingsApps';
import ResourceSettingsDetails from './components/ResourceSettingsDetails';
import ResourceSettingsNav, { ResourceSettingsSection } from './components/ResourceSettingsNav';
import useResourceEdit from './hooks/useResourceEdit';

const VALID_SECTIONS: ResourceSettingsSection[] = ['details', 'apps'];

function ResourceSettings() {
    const { resourceId } = useParams<{ resourceId: string }>();
    const { data: resource, isLoading, isError } = useQuery(resourceQueries.resource.byId(resourceId));
    const editForm = useResourceEdit(resource);
    const { activeSection, handleSectionChange } = useEditFormSection(VALID_SECTIONS, 'details');

    if (isError) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
                <Typography color="error" variant="body2">
                    There was an error loading this resource.
                </Typography>
                <Button component={RouterLink} to="/resources" size="small" sx={{ mt: 1 }}>
                    Back to Resources
                </Button>
            </Box>
        );
    }

    if (isLoading || !resource || !editForm) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
                <ResourcePageSkeleton />
            </Box>
        );
    }

    if (resource._canedit === false) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
                <Breadcrumbs
                    breadcrumbs={[
                        { name: 'Resources', path: '/resources' },
                        { name: resource.name, path: `/resources/${resource._id}` },
                        { name: 'Settings' },
                    ]}
                    accent="resources"
                    sx={{ mb: 2 }}
                />
                <Typography color="error" variant="body2">
                    You do not have permission to edit this resource.
                </Typography>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
            <Breadcrumbs
                breadcrumbs={[
                    { name: 'Resources', path: '/resources' },
                    { name: resource.name, path: `/resources/${resource._id}` },
                    { name: 'Edit' },
                ]}
                accent="resources"
                sx={{ mb: 2 }}
            />
            <Typography variant="h6" color="primary" sx={{ mb: 3 }}>
                {editForm.draft.name || 'Untitled resource'}
            </Typography>

            <EditFormContainer
                nav={
                    <ResourceSettingsNav
                        activeSection={activeSection}
                        numApps={editForm.draft.config?.services?.length ?? 0}
                        onSectionChange={handleSectionChange}
                    />
                }
                onCancel={editForm.handleCancel}
                onSubmit={editForm.handleSubmit}
                isSubmitting={editForm.isSubmitting}
                submitDisabled={!editForm.isDirty}
                submitLabel="Save Changes"
            >
                {activeSection === 'details' && (
                    <ResourceSettingsDetails
                        draft={editForm.draft}
                        onUpdateField={editForm.updateField}
                        onUpdateConfig={editForm.updateConfig}
                    />
                )}
                {activeSection === 'apps' && (
                    <ResourceSettingsApps
                        draft={editForm.draft}
                        onUpdateConfig={editForm.updateConfig}
                        onAddService={editForm.addService}
                        onRemoveService={editForm.removeService}
                        onUpdateService={editForm.updateService}
                    />
                )}
            </EditFormContainer>
        </Box>
    );
}

export default ResourceSettings;
