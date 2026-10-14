import { EditFormCheckboxField, EditFormField } from '@/components/EditForm/EditFormField';
import EditFormSection from '@/components/EditForm/EditFormSection';
import ProjectResourcesEditor from '@/features/Project/components/ProjectResourcesEditor';
import { ProjectEditFormApi } from '@/features/Project/hooks/useProjectEdit';
import { Alert, Box } from '@mui/material';

function ProjectSettingsResources({ editForm }: { editForm: ProjectEditFormApi }) {
    const { draft, updateField } = editForm;
    const usesPublicResources = !draft.noPublicResource;

    return (
        <EditFormSection
            title="Resources"
            description="Configure which computing resources this project is allowed to use."
        >
            <Box
                sx={{
                    p: 1.5,
                    border: '1px solid',
                    borderColor: '#e3e8ef',
                    borderRadius: 2,
                    bgcolor: '#fbfcfe',
                }}
            >
                <EditFormField
                    label="Public resources"
                    helperText="Public resources are shared computing resources available to all projects."
                >
                    <EditFormCheckboxField
                        label="Allow this project to use public resources"
                        description="When unchecked, jobs in this project can only run on private resources enabled for this project."
                        checked={usesPublicResources}
                        onChange={(checked) => updateField('noPublicResource', !checked)}
                    />
                    <Alert
                        severity={usesPublicResources ? 'success' : 'warning'}
                        sx={{ mt: 1, borderRadius: 2 }}
                        slotProps={{ message: { sx: { fontSize: '12px' } } }}
                    >
                        {usesPublicResources
                            ? 'This project can use public (shared) computing resources.'
                            : 'This project cannot use public computing resources.'}
                    </Alert>
                </EditFormField>
            </Box>

            <Box
                sx={{
                    p: 1.5,
                    border: '1px solid',
                    borderColor: '#e3e8ef',
                    borderRadius: 2,
                    bgcolor: 'background.paper',
                }}
            >
                <EditFormField
                    label="Private resources"
                    helperText="Enable private resources you administer so they can run jobs for this project."
                >
                    <ProjectResourcesEditor projectGroupId={draft.group_id} />
                </EditFormField>
            </Box>
        </EditFormSection>
    );
}

export default ProjectSettingsResources;
