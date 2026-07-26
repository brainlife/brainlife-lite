import { EditFormCheckboxField, EditFormField } from '@/components/EditForm/EditFormField';
import EditFormSection from '@/components/EditForm/EditFormSection';
import ProjectResourcesEditor from '@/features/Project/components/ProjectResourcesEditor';
import { ProjectEditFormApi } from '@/features/Project/hooks/useProjectEdit';
import { Alert } from '@mui/material';

function ProjectSettingsResources({ editForm }: { editForm: ProjectEditFormApi }) {
    const { draft, updateField } = editForm;
    const usesPublicResources = !draft.noPublicResource;

    return (
        <EditFormSection
            title="Resources"
            description="Configure which computing resources this project is allowed to use."
        >
            <EditFormField
                label="Public resources"
                helperText="Public resources are shared computing resources available to all projects."
                showDivider
            >
                <EditFormCheckboxField
                    label="Allow this project to use public resources"
                    description="When unchecked, jobs in this project can only run on private resources enabled for this project."
                    checked={usesPublicResources}
                    onChange={(checked) => updateField('noPublicResource', !checked)}
                />
                <Alert
                    severity={usesPublicResources ? 'success' : 'warning'}
                    sx={{ mt: 1 }}
                    slotProps={{ message: { sx: { fontSize: '12px' } } }}
                >
                    {usesPublicResources
                        ? 'This project can use public (shared) computing resources.'
                        : 'This project cannot use public computing resources.'}
                </Alert>
            </EditFormField>

            <EditFormField
                label="Private resources"
                helperText="Enable private resources you administer so they can run jobs for this project."
                showDivider
            >
                <ProjectResourcesEditor projectGroupId={draft.group_id} />
            </EditFormField>
        </EditFormSection>
    );
}

export default ProjectSettingsResources;
