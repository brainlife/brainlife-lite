import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import EditFormContainer from '@/components/EditForm/EditFormContainer';
import { editFormPagePaddingSx } from '@/components/EditForm/editFormPage.styles';
import useEditFormSection from '@/components/EditForm/useEditFormSection';
import { serializeEditDraft, validateEditDraft } from '@/features/Apps/AppSettings.helpers';
import useAppEditForm from '@/features/Apps/hooks/useAppEditForm';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { appQueries } from '@/hooks/appQueries';
import useUpdateAppById from '@/hooks/useUpdateAppById';
import { Box, Button, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useCallback } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import AppSettingsConfigurations from './components/AppSettingsConfigurations';
import AppSettingsDetails from './components/AppSettingsDetails';
import AppSettingsInputs from './components/AppSettingsInputs';
import AppSettingsLoadingSkeleton from './components/AppSettingsLoadingSkeleton';
import AppSettingsNav, { AppSettingsNavSection } from './components/AppSettingsNav';
import AppSettingsOutputs from './components/AppSettingsOutputs';

const VALID_SECTIONS: AppSettingsNavSection[] = ['details', 'configurations', 'inputs', 'outputs'];

function AppSettings() {
    const { appId } = useParams<{ appId: string }>();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { data: app, isLoading, isError } = useQuery(appQueries.detail(appId));
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());
    const editForm = useAppEditForm(app ?? undefined);
    const { mutate: updateApp, isPending: isSubmitting } = useUpdateAppById();
    const { activeSection, handleSectionChange } = useEditFormSection(VALID_SECTIONS, 'details');

    const handleCancel = useCallback(() => {
        navigate(-1);
    }, [navigate]);

    const handleSubmit = useCallback(() => {
        if (!editForm) return;
        const map = datatypesMap || new Map();
        const validation = validateEditDraft(editForm.draft, map);
        if (!validation.ok) {
            enqueueSnackbar({ variant: 'error', message: validation.error });
            return;
        }

        const payload = serializeEditDraft(editForm.draft);

        updateApp(payload, {
            onSuccess: () => {
                enqueueSnackbar({ variant: 'success', message: 'App updated successfully' });
                navigate(`/apps/${payload._id}`);
            },
            onError: () => {
                enqueueSnackbar({ variant: 'error', message: 'There was an error updating this app' });
            },
        });
    }, [datatypesMap, editForm, enqueueSnackbar, navigate, updateApp]);

    if (isError) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
                <Typography color="error" variant="body2">
                    There was an error loading this app.
                </Typography>
                <Button component={RouterLink} to="/apps" size="small" sx={{ mt: 1 }}>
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
                        { name: 'Apps', path: '/apps' },
                        { name: app.name, path: `/apps/${app._id}` },
                        { name: 'Settings' },
                    ]}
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
                    { name: 'Apps', path: '/apps' },
                    { name: app.name, path: `/apps/${app._id}` },
                    { name: 'Edit' },
                ]}
                sx={{ mb: 2 }}
            />
            <Typography variant="h6" color="primary" sx={{ mb: 3 }}>
                {app.name}
            </Typography>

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
                onCancel={handleCancel}
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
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
