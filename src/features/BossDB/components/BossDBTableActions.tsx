import CopyDatasetsToProjectButton from '@/components/CopyDatasetsToProjectButton';
import { useRegisterVirtualDatasets } from '@/hooks/useRegisterVirtualDatasets';
import { Box, Button } from '@mui/material';
import { X } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { bossDBRowId } from '../BossDB.helpers';
import type { BossDBSelectedChannel } from '../hooks/useBossDBTableState';

function BossDBTableActions({
    selectedChannels,
    disabled,
    onClearSelection,
}: {
    selectedChannels: BossDBSelectedChannel[];
    disabled: boolean;
    onClearSelection: () => void;
}) {
    const registerVirtualDatasets = useRegisterVirtualDatasets();
    if (selectedChannels.length === 0 || disabled) return null;

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
            <CopyDatasetsToProjectButton
                datasetIds={selectedChannels.map((item) => bossDBRowId(item.collection, item.experiment, item.channel))}
                disabled={selectedChannels.some((item) => !item.collection) || registerVirtualDatasets.isPending}
                pending={registerVirtualDatasets.isPending}
                onCopyToProject={async ({ projectToCopyTo }) => {
                    const groups = new Map<string, { experiment: string; channel: string }[]>();
                    selectedChannels.forEach((item) => {
                        const channels = groups.get(item.collection) ?? [];
                        channels.push({ experiment: item.experiment, channel: item.channel });
                        groups.set(item.collection, channels);
                    });
                    let count = 0;
                    for (const [collection, channels] of groups) {
                        const result = await registerVirtualDatasets.mutateAsync({
                            provider: 'bossdb',
                            project: projectToCopyTo,
                            collection,
                            channels,
                        });
                        count += result.count;
                    }
                    enqueueSnackbar(`${count} BossDB channel${count === 1 ? '' : 's'} available in Project Data`, {
                        variant: 'success',
                    });
                }}
            >
                Copy {selectedChannels.length} to project
            </CopyDatasetsToProjectButton>
            <Button variant="text" size="small" startIcon={<X size={14} />} onClick={onClearSelection}>
                Clear selection
            </Button>
        </Box>
    );
}

export default BossDBTableActions;
