import { AppEditFormApi } from '@/features/Apps/hooks/useAppEditForm';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { Box, Button } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import AppSettingsInputCard from './AppSettingsInputCard';
import { EDIT_FORM_MAX_WIDTH } from '@/components/EditForm/EditFormField';
import EditFormSection from '@/components/EditForm/EditFormSection';

function AppSettingsInputs({ editForm }: { editForm: AppEditFormApi }) {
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

    return (
        <EditFormSection
            title={`Inputs (${draft.inputs.length})`}
            description="Input datasets, datatypes, file mappings, and optional filters."
        >
            <Box sx={{ width: '100%', maxWidth: EDIT_FORM_MAX_WIDTH }}>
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
                <Button size="small" variant="outlined" onClick={addInput}>
                    Add Input
                </Button>
            </Box>
        </EditFormSection>
    );
}

export default AppSettingsInputs;
