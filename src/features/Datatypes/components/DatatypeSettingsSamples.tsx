import DatatypeSettingsSamplesDialog from '@/features/Datatypes/components/DatatypeSettingsSamplesDialog';
import { getSampleDatasetLabel } from '@/features/Datatypes/DatatypePage.helpers';
import { DatatypeEditApi } from '@/features/Datatypes/hooks/useDatatypeEdit';
import { datasetQueries } from '@/hooks/datasetQueries';
import { Box, Button, IconButton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { useState } from 'react';

function DatatypeSettingsSamples({ editForm }: { editForm: DatatypeEditApi }) {
    const { draft, addSamples, removeSample } = editForm;
    const [open, setOpen] = useState(false);
    const { data: sampleDatasets } = useQuery(datasetQueries.byIds.ids(draft.samples));
    const samplesById = new Map((sampleDatasets ?? []).map((dataset) => [dataset._id, dataset]));

    return (
        <Stack spacing={1.5}>
            {draft.samples.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                    No sample datasets
                </Typography>
            ) : (
                draft.samples.map((sampleId) => (
                    <Box
                        key={sampleId}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            px: 1.25,
                            py: 0.75,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 1,
                        }}
                    >
                        <Typography variant="body2" sx={{ minWidth: 0, flex: 1 }}>
                            {getSampleDatasetLabel(samplesById.get(sampleId), sampleId)}
                        </Typography>
                        <IconButton size="small" aria-label="remove sample" onClick={() => removeSample(sampleId)}>
                            <X size={14} />
                        </IconButton>
                    </Box>
                ))
            )}
            <Box>
                <Button size="small" variant="outlined" onClick={() => setOpen(true)}>
                    Add sample datasets
                </Button>
            </Box>
            <DatatypeSettingsSamplesDialog
                open={open}
                datatypeId={draft._id}
                datatypeName={draft.name}
                existingIds={draft.samples}
                onClose={() => setOpen(false)}
                onAdd={(datasetIds) => {
                    addSamples(datasetIds);
                    setOpen(false);
                }}
            />
        </Stack>
    );
}

export default DatatypeSettingsSamples;
