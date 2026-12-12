import EditFormSection from '@/components/Layout/EditFormSection';
import { AppEditApi } from '@/features/Apps/hooks/useAppEdit';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { Box, Button } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import AppSettingsInputCard from './AppSettingsInputCard';

function AddInputButton({ onAdd }: { onAdd: () => void }) {
    return (
        <Box>
            <Button size="medium" variant="contained" onClick={onAdd}>
                Add Input
            </Button>
        </Box>
    );
}

function AppSettingsInputs({ editForm }: { editForm: AppEditApi }) {
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());
    const {
        draft,
        addInput,
        updateInput,
        removeInput,
        swapInputs,
        setInputDatatype,
        addInputFile,
        removeInputFile,
        updateInputFile,
    } = editForm;

    const map = datatypesMap || new Map();
    const showAddButtonsAboveList = draft.inputs.length > 1;

    return (
        <EditFormSection
            title="Inputs"
            description="Input datasets, datatypes, file mappings, and optional filters."
            showDivider={false}
        >
            {showAddButtonsAboveList && <AddInputButton onAdd={addInput} />}
            {draft.inputs.map((input, index) => (
                <AppSettingsInputCard
                    key={input.pid}
                    input={input}
                    index={index}
                    totalCount={draft.inputs.length}
                    datatypesMap={map}
                    onUpdate={(updates) => updateInput(input.pid, updates)}
                    onRemove={() => removeInput(input.pid)}
                    onSwap={(direction) => {
                        const swapIndex = direction === 'up' ? index - 1 : index + 1;
                        const other = draft.inputs[swapIndex];
                        if (other) swapInputs(input.pid, other.pid);
                    }}
                    onDatatypeChange={(datatype) => setInputDatatype(input.pid, datatype)}
                    onAddFile={() => addInputFile(input.pid)}
                    onRemoveFile={(fileIndex) => removeInputFile(input.pid, fileIndex)}
                    onUpdateFile={(fileIndex, updates) => updateInputFile(input.pid, fileIndex, updates)}
                />
            ))}
            <AddInputButton onAdd={addInput} />
        </EditFormSection>
    );
}

export default AppSettingsInputs;
