import { AppEditFormApi } from '@/features/Apps/hooks/useAppEditForm';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { Box, Button } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import AppSettingsOutputCard from './AppSettingsOutputCard';
import { EDIT_FORM_MAX_WIDTH } from '@/components/EditForm/EditFormField';
import EditFormSection from '@/components/EditForm/EditFormSection';

function AppSettingsOutputs({ editForm }: { editForm: AppEditFormApi }) {
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());
    const { draft, addOutput, updateOutput, removeOutput, swapOutputs } = editForm;
    const map = datatypesMap || new Map();
    const inputIds = draft.inputs.map((input) => input.id || '').filter(Boolean);

    return (
        <EditFormSection
            title={`Outputs (${draft.outputs.length})`}
            description="Output directories, datatypes, tags, and archive settings."
        >
            <Box sx={{ width: '100%', maxWidth: EDIT_FORM_MAX_WIDTH }}>
                {draft.outputs.map((output, index) => (
                    <AppSettingsOutputCard
                        key={output.pid}
                        output={output}
                        index={index}
                        totalCount={draft.outputs.length}
                        inputIds={inputIds}
                        datatypesMap={map}
                        onUpdate={(updates) => updateOutput(output.pid, updates)}
                        onRemove={() => removeOutput(output.pid)}
                        onSwap={(direction) => {
                            const swapIndex = direction === 'up' ? index - 1 : index + 1;
                            const other = draft.outputs[swapIndex];
                            if (other) swapOutputs(output.pid, other.pid);
                        }}
                        onDatatypeChange={(datatype) =>
                            updateOutput(output.pid, {
                                datatype: datatype || undefined,
                                datatype_tags: [],
                            })
                        }
                    />
                ))}
                <Button size="small" variant="outlined" onClick={addOutput}>
                    Add Output
                </Button>
            </Box>
        </EditFormSection>
    );
}

export default AppSettingsOutputs;
