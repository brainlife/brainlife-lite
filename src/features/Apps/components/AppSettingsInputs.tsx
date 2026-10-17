import { AppEditApi } from '@/features/Apps/hooks/useAppEdit';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { Box, Button, Stack } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import PageSection from '@/components/Layout/PageSection';
import AppSettingsInputCard from './AppSettingsInputCard';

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

    return (
        <PageSection title="Inputs" description="Input datasets, datatypes, file mappings, and optional filters.">
            <Stack spacing={2}>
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
                <Box>
                    <Button size="medium" variant="contained" disableElevation onClick={addInput}>
                        Add Input
                    </Button>
                </Box>
            </Stack>
        </PageSection>
    );
}

export default AppSettingsInputs;
