import CopyDatasetsToProjectButton from '@/components/CopyDatasetsToProjectButton';
import { useRegisterVirtualDatasets } from '@/hooks/useRegisterVirtualDatasets';
import { enqueueSnackbar } from 'notistack';
import { bossDBRowId } from '../BossDB.helpers';
import type { BossDBSelectedChannel } from '../hooks/useBossDBTableState';

function BossDBTableActions({
    selectedChannels,
    collectionName,
    disabled,
}: {
    selectedChannels: BossDBSelectedChannel[];
    collectionName: string;
    disabled: boolean;
}) {
    const registerVirtualDatasets = useRegisterVirtualDatasets();
    if (selectedChannels.length === 0 || disabled) return null;

    return (
        <CopyDatasetsToProjectButton
            datasetIds={selectedChannels.map((item) => bossDBRowId(item.experiment, item.channel))}
            disabled={!collectionName || registerVirtualDatasets.isPending}
            pending={registerVirtualDatasets.isPending}
            onCopyToProject={async ({ projectToCopyTo }) => {
                const result = await registerVirtualDatasets.mutateAsync({
                    provider: 'bossdb',
                    project: projectToCopyTo,
                    collection: collectionName,
                    channels: selectedChannels,
                });
                enqueueSnackbar(
                    `${result.count} BossDB channel${result.count === 1 ? '' : 's'} available in Project Data`,
                    { variant: 'success' }
                );
            }}
        >
            Copy {selectedChannels.length} to project
        </CopyDatasetsToProjectButton>
    );
}

export default BossDBTableActions;
