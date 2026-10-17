import { AppEditApi } from '@/features/Apps/hooks/useAppEdit';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { Box, Button, Stack } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import PageSection from '@/components/Layout/PageSection';
import AppSettingsOutputCard from './AppSettingsOutputCard';

function AppSettingsOutputs({ editForm }: { editForm: AppEditApi }) {
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());
    const { draft, addOutput, updateOutput, removeOutput, swapOutputs } = editForm;
    const map = datatypesMap || new Map();
    const inputIds = draft.inputs.map((input) => input.id || '').filter(Boolean);

    return (
        <PageSection title="Outputs" description="Output directories, datatypes, tags, and archive settings.">
            <Stack spacing={2}>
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
                <Box>
                    <Button variant="contained" disableElevation onClick={addOutput}>
                        Add Output
                    </Button>
                </Box>
            </Stack>
        </PageSection>
    );
}

export default AppSettingsOutputs;
