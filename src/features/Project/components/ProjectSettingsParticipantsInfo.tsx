import { EditFormCheckboxField, EditFormField } from '@/components/EditForm/EditFormField';
import EditFormSection from '@/components/EditForm/EditFormSection';
import { ProjectEditFormApi } from '@/features/Project/hooks/useProjectEdit';
import { Alert, Box } from '@mui/material';

function ProjectSettingsParticipantsInfo({ editForm }: { editForm: ProjectEditFormApi }) {
    const { draft, updateField } = editForm;

    return (
        <EditFormSection
            title="Participants Info"
            description="Control whether participant information can be published with this project."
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
                    label="Publish participant info"
                    helperText="When enabled, participant info in this project is treated as public and may be included in publications."
                >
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
                        Only include information authorized by your IRB or consented by your test subjects. Do not
                        include any personal identifiable information.
                    </Alert>
                </EditFormField>
            </Box>
        </EditFormSection>
    );
}

export default ProjectSettingsParticipantsInfo;
