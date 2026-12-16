import { EditFormCheckboxField } from '@/ui/Layout/EditFormField';
import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import { ProjectEditFormApi } from '@/features/Project/hooks/useProjectEdit';
import { Alert } from '@mui/material';

function ProjectSettingsParticipantsInfo({ editForm }: { editForm: ProjectEditFormApi }) {
    const { draft, updateField } = editForm;

    return (
        <EditFormSection
            title="Participants Info"
            description="When enabled, participant info in this project is treated as public and may be included in publications."
            showDivider={false}
        >
            <PageSection>
                <EditFormCheckboxField
                    label="Make participant info public"
                    description="Include participant info in publications and treat it as public project data."
                    checked={!!draft.publishParticipantsInfo}
                    onChange={(checked) => updateField('publishParticipantsInfo', checked)}
                />
                <Alert
                    severity="warning"
                    sx={{ mt: 1, borderRadius: 2 }}
                    slotProps={{ message: { sx: { fontSize: '12px' } } }}
                >
                    Only include information authorized by your IRB or consented by your test subjects. Do not include
                    any personal identifiable information.
                </Alert>
            </PageSection>
        </EditFormSection>
    );
}

export default ProjectSettingsParticipantsInfo;
