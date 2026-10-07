import EditMarkdown from '@/components/Markdown/EditMarkdown';
import { EditFormField } from '@/components/EditForm/EditFormField';
import EditFormSection from '@/components/EditForm/EditFormSection';
import DatatypeSettingsSamples from '@/features/Datatypes/components/DatatypeSettingsSamples';
import { DatatypeEditApi } from '@/features/Datatypes/hooks/useDatatypeEdit';
import { TextField } from '@mui/material';

function DatatypeSettingsDetails({ editForm }: { editForm: DatatypeEditApi }) {
    const { draft, updateDraft } = editForm;

    return (
        <EditFormSection title="Details" description="Name, description, about page, and sample datasets.">
            <EditFormField label="Name" required showDivider>
                <TextField
                    fullWidth
                    size="medium"
                    value={draft.name}
                    onChange={(event) => updateDraft({ name: event.target.value })}
                    placeholder="neuro/anat/t1w"
                    required
                />
            </EditFormField>

            <EditFormField label="Description" showDivider>
                <TextField
                    fullWidth
                    size="medium"
                    multiline
                    minRows={3}
                    value={draft.desc}
                    onChange={(event) => updateDraft({ desc: event.target.value })}
                    placeholder="Short description of this datatype"
                />
            </EditFormField>

            <EditFormField label="About" helperText="Extended description in markdown." showDivider>
                <EditMarkdown
                    value={draft.readme}
                    onChange={(readme) => updateDraft({ readme })}
                    placeholder="Describe this datatype"
                    minRows={8}
                />
            </EditFormField>

            <EditFormField
                label="Sample datasets"
                helperText="Select sample datasets that are representative of this datatype for other users to use as examples."
            >
                <DatatypeSettingsSamples editForm={editForm} />
            </EditFormField>
        </EditFormSection>
    );
}

export default DatatypeSettingsDetails;
