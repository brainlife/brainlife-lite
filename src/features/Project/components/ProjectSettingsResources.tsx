import { EditFormCheckboxField } from '@/components/Layout/EditFormField';
import EditFormSection from '@/components/Layout/EditFormSection';
import PageSection from '@/components/Layout/PageSection';
import ProjectResourcesEditor from '@/features/Project/components/ProjectResourcesEditor';
import { ProjectEditFormApi } from '@/features/Project/hooks/useProjectEdit';
import { Alert } from '@mui/material';

function ProjectSettingsResources({ editForm }: { editForm: ProjectEditFormApi }) {
    const { draft, updateField } = editForm;
    const usesPublicResources = !draft.noPublicResource;

    return (
        <>
            <EditFormSection
                title="Public resources"
                description="Public resources are shared computing resources available to all projects."
                showDivider={false}
            >
                <PageSection>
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
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Private resources"
                description="Enable private resources you administer so they can run jobs for this project."
                showDivider={false}
            >
                <PageSection>
                    <ProjectResourcesEditor projectGroupId={draft.group_id} />
                </PageSection>
            </EditFormSection>
        </>
    );
}

export default ProjectSettingsResources;
