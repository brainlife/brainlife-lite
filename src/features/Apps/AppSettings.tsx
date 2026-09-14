import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import EditFormContainer from '@/components/EditForm/EditFormContainer';
import { editFormPagePaddingSx } from '@/components/EditForm/editFormPage.styles';
import useEditFormSection from '@/components/EditForm/useEditFormSection';
import { useAuth } from '@/contexts/AuthContext';
import { getAppsListPath } from '@/features/Apps/AppsPage.helpers';
import useAppEdit from '@/features/Apps/hooks/useAppEdit';
import { appQueries } from '@/hooks/appQueries';
import { Box, Button, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';
import AppSettingsConfigurations from './components/AppSettingsConfigurations';
import AppSettingsDetails from './components/AppSettingsDetails';
import AppSettingsInputs from './components/AppSettingsInputs';
import AppSettingsLoadingSkeleton from './components/AppSettingsLoadingSkeleton';
import AppSettingsNav, { AppSettingsNavSection } from './components/AppSettingsNav';
import AppSettingsOutputs from './components/AppSettingsOutputs';

const VALID_SECTIONS: AppSettingsNavSection[] = ['details', 'configurations', 'inputs', 'outputs'];

function AppSettings() {
    const { appId } = useParams<{ appId: string }>();
    const { auth } = useAuth();
    const userId = auth.payload.sub?.toString();
    const { data: app, isLoading, isError } = useQuery(appQueries.detail(appId));
    const editForm = useAppEdit(app ?? undefined);
    const { activeSection, handleSectionChange } = useEditFormSection(VALID_SECTIONS, 'details');
    const appsListPath = getAppsListPath(app ?? undefined, userId);

    if (isError) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
                <Typography color="error" variant="body2">
                    There was an error loading this app.
                </Typography>
                <Button component={RouterLink} to={appsListPath} size="small" sx={{ mt: 1 }}>
                    Back to Apps
                </Button>
            </Box>
        );
    }

    if (isLoading || !app || !editForm) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
                <AppSettingsLoadingSkeleton section={activeSection} />
            </Box>
        );
    }

    if (!app._canedit) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
                <Breadcrumbs
                    breadcrumbs={[
                        { name: 'Apps', path: appsListPath },
                        { name: app.name, path: `/apps/${app._id}` },
                        { name: 'Settings' },
                    ]}
                    accent="apps"
                    sx={{ mb: 2 }}
                />
                <Typography color="error" variant="body2">
                    You do not have permission to edit this app.
                </Typography>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
            <Breadcrumbs
                breadcrumbs={[
                    { name: 'Apps', path: appsListPath },
                    { name: app.name, path: `/apps/${app._id}` },
                    { name: 'Edit' },
                ]}
                accent="apps"
                sx={{ mb: 2 }}
            />

            <EditFormContainer
                nav={
                    <AppSettingsNav
                        activeSection={activeSection}
                        numInputs={editForm.draft.inputs.length}
                        numOutputs={editForm.draft.outputs.length}
                        numConfigurations={editForm.draft.configParams.length}
                        onSectionChange={handleSectionChange}
                    />
                }
                onCancel={editForm.handleCancel}
                onSubmit={editForm.handleSubmit}
                isSubmitting={editForm.isSubmitting}
                submitDisabled={!editForm.isDirty}
                submitLabel="Save Changes"
            >
                {activeSection === 'details' && <AppSettingsDetails editForm={editForm} />}
                {activeSection === 'configurations' && <AppSettingsConfigurations editForm={editForm} />}
                {activeSection === 'inputs' && <AppSettingsInputs editForm={editForm} />}
                {activeSection === 'outputs' && <AppSettingsOutputs editForm={editForm} />}
            </EditFormContainer>
        </Box>
    );
}

export default AppSettings;
