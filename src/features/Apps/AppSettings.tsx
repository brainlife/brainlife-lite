import Page from '@/components/Layout/Page';
import Breadcrumbs from '@/components/Breadcrumbs';
import EditFormContainer from '@/components/Layout/EditFormContainer';
import useEditFormSection from '@/components/Layout/useEditFormSection';
import Tabs from '@/components/Tabs';
import { useAuth } from '@/contexts/AuthContext';
import { getAppsListPath } from '@/features/Apps/AppsPage.helpers';
import useAppEdit from '@/features/Apps/hooks/useAppEdit';
import { appQueries } from '@/domains/app/appQueries';
import { Button, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';
import AppSettingsConfigurations from './components/AppSettingsConfigurations';
import AppSettingsDetails from './components/AppSettingsDetails';
import AppSettingsInputs from './components/AppSettingsInputs';
import AppSettingsLoadingSkeleton from './components/AppSettingsLoadingSkeleton';
import AppSettingsOutputs from './components/AppSettingsOutputs';

type AppSettingsSection = 'details' | 'configurations' | 'inputs' | 'outputs';

const VALID_SECTIONS: AppSettingsSection[] = ['details', 'configurations', 'inputs', 'outputs'];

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
            <Page>
                <Typography color="error" variant="body2">
                    There was an error loading this app.
                </Typography>
                <Button component={RouterLink} to={appsListPath} size="small" sx={{ mt: 1 }}>
                    Back to Apps
                </Button>
            </Page>
        );
    }

    if (isLoading || !app || !editForm) {
        return (
            <Page>
                <AppSettingsLoadingSkeleton section={activeSection} />
            </Page>
        );
    }

    if (!app._canedit) {
        return (
            <Page>
                <Breadcrumbs
                    breadcrumbs={[
                        { name: 'Apps', path: appsListPath },
                        { name: app.name, path: `/apps/${app._id}` },
                        { name: 'Settings' },
                    ]}
                    sx={{ mb: 2 }}
                />
                <Typography color="error" variant="body2">
                    You do not have permission to edit this app.
                </Typography>
            </Page>
        );
    }

    return (
        <Page fillViewport sx={{ paddingBottom: '0 !important' }}>
            <Breadcrumbs
                breadcrumbs={[
                    { name: 'Apps', path: appsListPath },
                    { name: app.name, path: `/apps/${app._id}` },
                    { name: 'Edit' },
                ]}
                sx={{ mb: 2 }}
            />

            <EditFormContainer
                tabs={
                    <Tabs
                        tabs={[
                            { label: 'Details', value: 'details' },
                            {
                                label: `Configurations (${editForm.draft.configParams.length})`,
                                value: 'configurations',
                            },
                            { label: `Inputs (${editForm.draft.inputs.length})`, value: 'inputs' },
                            { label: `Outputs (${editForm.draft.outputs.length})`, value: 'outputs' },
                        ]}
                        value={activeSection}
                        onChange={handleSectionChange}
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
        </Page>
    );
}

export default AppSettings;
