import Page from '@/components/Layout/Page';
import Breadcrumbs from '@/components/Breadcrumbs';
import EditFormContainer from '@/components/Layout/EditFormContainer';
import useEditFormSection from '@/components/Layout/useEditFormSection';
import Tabs from '@/components/Tabs';
import { useAuth } from '@/contexts/AuthContext';
import { canEditDatatype } from '@/features/Datatypes/DatatypePage.helpers';
import DatatypeSettingsAccess from '@/features/Datatypes/components/DatatypeSettingsAccess';
import DatatypeSettingsDetails from '@/features/Datatypes/components/DatatypeSettingsDetails';
import DatatypeSettingsDevelopment from '@/features/Datatypes/components/DatatypeSettingsDevelopment';
import DatatypeSettingsExport from '@/features/Datatypes/components/DatatypeSettingsExport';
import DatatypeSettingsVisualizers from '@/features/Datatypes/components/DatatypeSettingsVisualizers';
import useDatatypeEdit from '@/features/Datatypes/hooks/useDatatypeEdit';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { Button, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';

type DatatypeSettingsSection = 'details' | 'access' | 'development' | 'visualizers' | 'export';

const VALID_SECTIONS: DatatypeSettingsSection[] = ['details', 'access', 'development', 'visualizers', 'export'];

function DatatypeSettings() {
    const { datatypeId } = useParams<{ datatypeId: string }>();
    const { auth } = useAuth();
    const { data: datatype, isLoading, isError } = useQuery(datatypeQueries.detail(datatypeId));
    const editForm = useDatatypeEdit(datatype ?? undefined);
    const { activeSection, handleSectionChange } = useEditFormSection(VALID_SECTIONS, 'details');
    const datatypePath = datatype?._id ? `/datatypes/${datatype._id}` : '/datatypes?scope=public';

    if (isError) {
        return (
            <Page>
                <Typography color="error" variant="body2">
                    There was an error loading this datatype.
                </Typography>
                <Button component={RouterLink} to="/datatypes?scope=public" size="small" sx={{ mt: 1 }}>
                    Back to Datatypes
                </Button>
            </Page>
        );
    }

    if (isLoading || !datatype || !editForm) {
        return (
            <Page>
                <Skeleton height={24} width={240} sx={{ mb: 2 }} />
                <Skeleton variant="rectangular" height={420} sx={{ borderRadius: 1 }} />
            </Page>
        );
    }

    const canEdit = canEditDatatype(datatype, auth.payload.sub, auth.payload.scopes?.warehouse);

    if (!canEdit) {
        return (
            <Page>
                <Breadcrumbs
                    breadcrumbs={[
                        { name: 'Datatypes', path: '/datatypes?scope=public' },
                        { name: datatype.name, path: datatypePath },
                        { name: 'Settings' },
                    ]}
                    sx={{ mb: 2 }}
                />
                <Typography color="error" variant="body2">
                    You do not have permission to edit this datatype.
                </Typography>
            </Page>
        );
    }

    return (
        <Page fillViewport sx={{ paddingBottom: '0 !important' }}>
            <Breadcrumbs
                breadcrumbs={[
                    { name: 'Datatypes', path: '/datatypes?scope=public' },
                    { name: datatype.name, path: datatypePath },
                    { name: 'Edit' },
                ]}
                sx={{ mb: 2 }}
            />
            <EditFormContainer
                tabs={
                    <Tabs
                        tabs={[
                            { label: 'Details', value: 'details' },
                            { label: 'Access', value: 'access' },
                            { label: 'Development', value: 'development' },
                            { label: 'Visualizers', value: 'visualizers' },
                            { label: 'Export', value: 'export' },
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
                {activeSection === 'details' && <DatatypeSettingsDetails editForm={editForm} />}
                {activeSection === 'access' && <DatatypeSettingsAccess editForm={editForm} />}
                {activeSection === 'development' && <DatatypeSettingsDevelopment editForm={editForm} />}
                {activeSection === 'visualizers' && <DatatypeSettingsVisualizers editForm={editForm} />}
                {activeSection === 'export' && <DatatypeSettingsExport editForm={editForm} />}
            </EditFormContainer>
        </Page>
    );
}

export default DatatypeSettings;
