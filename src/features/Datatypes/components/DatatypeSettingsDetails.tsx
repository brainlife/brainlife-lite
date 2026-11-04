import EditFormSection from '@/components/Layout/EditFormSection';
import PageSection from '@/components/Layout/PageSection';
import EditMarkdown from '@/components/Markdown/EditMarkdown';
import DatatypeSettingsSamples from '@/features/Datatypes/components/DatatypeSettingsSamples';
import { DatatypeEditApi } from '@/features/Datatypes/hooks/useDatatypeEdit';
import { FormLabel, TextField } from '@mui/material';
import { useId } from 'react';

function DatatypeSettingsDetails({ editForm }: { editForm: DatatypeEditApi }) {
    const { draft, updateDraft } = editForm;
    const nameId = useId();
    const descriptionId = useId();

    return (
        <>
            <EditFormSection
                title="Details"
                description="Name and short description of this datatype."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <FormLabel htmlFor={nameId} required>
                        Name
                    </FormLabel>
                    <TextField
                        id={nameId}
                        fullWidth
                        size="medium"
                        value={draft.name}
                        onChange={(event) => updateDraft({ name: event.target.value })}
                        placeholder="neuro/anat/t1w"
                        required
                    />
                    <FormLabel htmlFor={descriptionId}>Description</FormLabel>
                    <TextField
                        id={descriptionId}
                        fullWidth
                        size="medium"
                        multiline
                        minRows={3}
                        value={draft.desc}
                        onChange={(event) => updateDraft({ desc: event.target.value })}
                        placeholder="Short description of this datatype"
                    />
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Sample datasets"
                description="Select sample datasets that are representative of this datatype for other users to use as examples."
                showDivider={false}
            >
                <PageSection>
                    <DatatypeSettingsSamples editForm={editForm} />
                </PageSection>
            </EditFormSection>

            <EditFormSection title="About" description="Extended description in markdown." showDivider={false}>
                <PageSection>
                    <EditMarkdown
                        value={draft.readme}
                        onChange={(readme) => updateDraft({ readme })}
                        placeholder="Describe this datatype"
                        minRows={8}
                    />
                </PageSection>
            </EditFormSection>
        </>
    );
}

export default DatatypeSettingsDetails;
