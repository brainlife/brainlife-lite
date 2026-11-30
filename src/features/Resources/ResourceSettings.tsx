import Page from '@/components/Layout/Page';
import Breadcrumbs from '@/components/Breadcrumbs';
import EditFormContainer from '@/components/Layout/EditFormContainer';
import useEditFormSection from '@/components/Layout/useEditFormSection';
import Tabs from '@/components/Tabs';
import { resourceQueries } from '@/hooks/resourceQueries';
import { Button, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';
import ResourcePageSkeleton from './components/ResourcePageSkeleton';
import ResourceSettingsApps from './components/ResourceSettingsApps';
import ResourceSettingsAws from './components/ResourceSettingsAws';
import ResourceSettingsDetails from './components/ResourceSettingsDetails';
import ResourceSettingsEnv from './components/ResourceSettingsEnv';
import ResourceSettingsSsh from './components/ResourceSettingsSsh';
import useResourceEdit from './hooks/useResourceEdit';

type ResourceSettingsSection = 'details' | 'apps';

const VALID_SECTIONS: ResourceSettingsSection[] = ['details', 'apps'];

function ResourceSettings() {
    const { resourceId } = useParams<{ resourceId: string }>();
    const { data: resource, isLoading, isError } = useQuery(resourceQueries.resource.byId(resourceId));
    const editForm = useResourceEdit(resource);
    const { activeSection, handleSectionChange } = useEditFormSection(VALID_SECTIONS, 'details');

    if (isError) {
        return (
            <Page>
                <Typography color="error" variant="body2">
                    There was an error loading this resource.
                </Typography>
                <Button component={RouterLink} to="/resources" size="small" sx={{ mt: 1 }}>
                    Back to Resources
                </Button>
            </Page>
        );
    }

    if (isLoading || !resource || !editForm) {
        return (
            <Page>
                <ResourcePageSkeleton />
            </Page>
        );
    }

    if (resource._canedit === false) {
        return (
            <Page>
                <Breadcrumbs
                    breadcrumbs={[
                        { name: 'Resources', path: '/resources' },
                        { name: resource.name, path: `/resources/${resource._id}` },
                        { name: 'Settings' },
                    ]}
                    sx={{ mb: 2 }}
                />
                <Typography color="error" variant="body2">
                    You do not have permission to edit this resource.
                </Typography>
            </Page>
        );
    }

    return (
        <Page fillViewport sx={{ paddingBottom: '0 !important' }}>
            <Breadcrumbs
                breadcrumbs={[
                    { name: 'Resources', path: '/resources' },
                    { name: resource.name, path: `/resources/${resource._id}` },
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
                                label: `Apps (${editForm.draft.config?.services?.length ?? 0})`,
                                value: 'apps',
                            },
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
                {activeSection === 'details' && (
                    <ResourceSettingsDetails
                        draft={editForm.draft}
                        onUpdateField={editForm.updateField}
                        onUpdateConfig={editForm.updateConfig}
                    >
                        {editForm.draft.resource_type === 'aws_batch' ? (
                            <ResourceSettingsAws
                                draft={editForm.draft}
                                awsCredentials={editForm.awsCredentials}
                                onUpdateAwsConfig={editForm.updateAwsConfig}
                                onAwsCredentialsReplaceStart={editForm.startReplacingAwsCredentials}
                                onAwsCredentialsReplaceCancel={editForm.cancelReplacingAwsCredentials}
                                onAwsCredentialsChange={editForm.updateAwsCredentials}
                            />
                        ) : (
                            <ResourceSettingsSsh
                                key={editForm.saveCount}
                                draft={editForm.draft}
                                onUpdateField={editForm.updateField}
                                onUpdateConfig={editForm.updateConfig}
                            />
                        )}
                        <ResourceSettingsEnv
                            envsText={editForm.envsText}
                            envsError={editForm.envsError}
                            onEnvsTextChange={editForm.updateEnvsText}
                        />
                    </ResourceSettingsDetails>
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
        </Page>
    );
}

export default ResourceSettings;
