import { EditFormCheckboxField, EditFormField } from '@/components/EditForm/EditFormField';
import EditFormSection from '@/components/EditForm/EditFormSection';
import { ProjectEditFormApi } from '@/features/Project/hooks/useProjectEdit';
import { Alert } from '@mui/material';

function ProjectSettingsParticipantsInfo({ editForm }: { editForm: ProjectEditFormApi }) {
    const { draft, updateField } = editForm;

    return (
        <EditFormSection
            title="Participants Info"
            description="Control whether participant information can be published with this project."
        >
            <EditFormField
                label="Publish participant info"
                helperText="When enabled, participant info in this project is treated as public and may be included in publications."
                showDivider
            >
                <EditFormCheckboxField
                    label="Publish participant info"
                    description="Make participant info in this project public and include it in publications."
                    checked={!!draft.publishParticipantsInfo}
                    onChange={(checked) => updateField('publishParticipantsInfo', checked)}
                />
                <Alert severity="warning" sx={{ mt: 1 }} slotProps={{ message: { sx: { fontSize: '12px' } } }}>
                    Only include information authorized by your IRB or consented by your test subjects. Do not include
                    any personal identifiable information.
                </Alert>
            </EditFormField>
        </EditFormSection>
    );
}

export default ProjectSettingsParticipantsInfo;
