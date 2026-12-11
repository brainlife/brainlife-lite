import EditFormSection from '@/components/Layout/EditFormSection';
import { AppEditApi } from '@/features/Apps/hooks/useAppEdit';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { Box, Button } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import AppSettingsOutputCard from './AppSettingsOutputCard';

function AddOutputButton({ onAdd }: { onAdd: () => void }) {
    return (
        <Box>
            <Button variant="contained" onClick={onAdd}>
                Add Output
            </Button>
        </Box>
    );
}

function AppSettingsOutputs({ editForm }: { editForm: AppEditApi }) {
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());
    const { draft, addOutput, updateOutput, removeOutput, swapOutputs } = editForm;
    const map = datatypesMap || new Map();
    const inputIds = draft.inputs.map((input) => input.id || '').filter(Boolean);
    const showAddButtonsAboveList = draft.outputs.length > 1;

    return (
        <EditFormSection
            title="Outputs"
            description="Output directories, datatypes, tags, and archive settings."
            showDivider={false}
        >
            {showAddButtonsAboveList && <AddOutputButton onAdd={addOutput} />}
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
            <AddOutputButton onAdd={addOutput} />
        </EditFormSection>
    );
}

export default AppSettingsOutputs;
