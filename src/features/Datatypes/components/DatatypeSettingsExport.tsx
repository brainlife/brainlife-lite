import { EditFormField } from '@/components/EditForm/EditFormField';
import EditFormSection from '@/components/EditForm/EditFormSection';
import { DatatypeEditApi } from '@/features/Datatypes/hooks/useDatatypeEdit';
import { TextField } from '@mui/material';

const BIDS_PLACEHOLDER = `{
    "derivatives": "dwi",
    "maps": [
        { "src": "dwi.nii.gz", "dest": "dwi.nii.gz", "json": "dwi.json" }
    ]
}`;

function DatatypeSettingsExport({ editForm }: { editForm: DatatypeEditApi }) {
    const { draft, updateDraft } = editForm;

    return (
        <EditFormSection title="Export" description="How datasets of this datatype are written out as BIDS.">
            <EditFormField
                label="BIDS export"
                helperText="Leave empty to clear BIDS export. Otherwise use a derivatives string and a maps array. Each map needs src and dest. json is optional."
            >
                <TextField
                    fullWidth
                    multiline
                    minRows={8}
                    value={draft.bidsText}
                    onChange={(event) => updateDraft({ bidsText: event.target.value })}
                    placeholder={BIDS_PLACEHOLDER}
                    slotProps={{
                        input: {
                            sx: { fontFamily: 'monospace', fontSize: '0.85rem' },
                        },
                    }}
                />
            </EditFormField>
        </EditFormSection>
    );
}

export default DatatypeSettingsExport;
