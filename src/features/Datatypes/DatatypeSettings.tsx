import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import EditFormContainer from '@/components/EditForm/EditFormContainer';
import { editFormPagePaddingSx } from '@/components/EditForm/editFormPage.styles';
import useEditFormSection from '@/components/EditForm/useEditFormSection';
import { useAuth } from '@/contexts/AuthContext';
import { canEditDatatype } from '@/features/Datatypes/DatatypePage.helpers';
import DatatypeSettingsAccess from '@/features/Datatypes/components/DatatypeSettingsAccess';
import DatatypeSettingsDetails from '@/features/Datatypes/components/DatatypeSettingsDetails';
import DatatypeSettingsDevelopment from '@/features/Datatypes/components/DatatypeSettingsDevelopment';
import DatatypeSettingsExport from '@/features/Datatypes/components/DatatypeSettingsExport';
import DatatypeSettingsNav, { DatatypeSettingsSection } from '@/features/Datatypes/components/DatatypeSettingsNav';
import DatatypeSettingsVisualizers from '@/features/Datatypes/components/DatatypeSettingsVisualizers';
import useDatatypeEdit from '@/features/Datatypes/hooks/useDatatypeEdit';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { Box, Button, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';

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
            <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
                <Typography color="error" variant="body2">
                    There was an error loading this datatype.
                </Typography>
                <Button component={RouterLink} to="/datatypes?scope=public" size="small" sx={{ mt: 1 }}>
                    Back to Datatypes
                </Button>
            </Box>
        );
    }

    if (isLoading || !datatype || !editForm) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
                <Skeleton height={24} width={240} sx={{ mb: 2 }} />
                <Skeleton variant="rectangular" height={420} sx={{ borderRadius: 1 }} />
            </Box>
        );
    }

    const canEdit = canEditDatatype(datatype, auth.payload.sub, auth.payload.scopes?.warehouse);

    if (!canEdit) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
                <Breadcrumbs
                    breadcrumbs={[
                        { name: 'Datatypes', path: '/datatypes?scope=public' },
                        { name: datatype.name, path: datatypePath },
                        { name: 'Settings' },
                    ]}
                    accent="datatypes"
                    sx={{ mb: 2 }}
                />
                <Typography color="error" variant="body2">
                    You do not have permission to edit this datatype.
                </Typography>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
            <Breadcrumbs
                breadcrumbs={[
                    { name: 'Datatypes', path: '/datatypes?scope=public' },
                    { name: datatype.name, path: datatypePath },
                    { name: 'Edit' },
                ]}
                accent="datatypes"
                sx={{ mb: 2 }}
            />
            <EditFormContainer
                nav={<DatatypeSettingsNav activeSection={activeSection} onSectionChange={handleSectionChange} />}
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
        </Box>
    );
}

export default DatatypeSettings;
