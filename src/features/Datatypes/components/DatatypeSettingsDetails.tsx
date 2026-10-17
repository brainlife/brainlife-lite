import EditMarkdown from '@/components/Markdown/EditMarkdown';
import PageSection from '@/components/Layout/PageSection';
import DatatypeSettingsSamples from '@/features/Datatypes/components/DatatypeSettingsSamples';
import { DatatypeEditApi } from '@/features/Datatypes/hooks/useDatatypeEdit';
import { Stack, TextField } from '@mui/material';

function DatatypeSettingsDetails({ editForm }: { editForm: DatatypeEditApi }) {
    const { draft, updateDraft } = editForm;

    return (
        <>
            <PageSection title="Details" description="Name and short description of this datatype.">
                <Stack spacing={2} mt={1}>
                    <TextField
                        fullWidth
                        size="medium"
                        label="Name"
                        value={draft.name}
                        onChange={(event) => updateDraft({ name: event.target.value })}
                        placeholder="neuro/anat/t1w"
                        required
                    />
                    <TextField
                        fullWidth
                        size="medium"
                        multiline
                        minRows={3}
                        label="Description"
                        value={draft.desc}
                        onChange={(event) => updateDraft({ desc: event.target.value })}
                        placeholder="Short description of this datatype"
                    />
                </Stack>
            </PageSection>

            <PageSection title="About" description="Extended description in markdown.">
                <EditMarkdown
                    value={draft.readme}
                    onChange={(readme) => updateDraft({ readme })}
                    placeholder="Describe this datatype"
                    minRows={8}
                />
            </PageSection>

            <PageSection
                title="Sample datasets"
                description="Select sample datasets that are representative of this datatype for other users to use as examples."
            >
                <DatatypeSettingsSamples editForm={editForm} />
            </PageSection>
        </>
    );
}

export default DatatypeSettingsDetails;
