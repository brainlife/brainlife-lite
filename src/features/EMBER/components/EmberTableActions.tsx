import CopyDatasetsToProjectButton from '@/components/CopyDatasetsToProjectButton';
import { useRegisterVirtualDatasets } from '@/hooks/useRegisterVirtualDatasets';
import { IDandiset } from '@/models/Dandi.model';
import { Box, Button } from '@mui/material';
import { Download, X } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { useState } from 'react';
import EmberDownloadDialog from './EmberDownloadDialog';

function EmberTableActions({
    selectedAssetIds,
    assetDatatypes,
    identifier,
    dandiset,
    version,
    disabled,
    onClearSelection,
}: {
    selectedAssetIds: string[];
    assetDatatypes: Record<string, string>;
    identifier: string;
    dandiset?: IDandiset | undefined | null;
    version: string;
    disabled: boolean;
    onClearSelection: () => void;
}) {
    const [downloadOpen, setDownloadOpen] = useState(false);
    const registerVirtualDatasets = useRegisterVirtualDatasets();

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
            <Button
                variant="outlined"
                size="small"
                disabled={disabled}
                startIcon={<Download size={16} />}
                onClick={() => setDownloadOpen(true)}
            >
                Download Entire Dataset
            </Button>

            {selectedAssetIds.length > 0 && !disabled && (
                <>
                    <CopyDatasetsToProjectButton
                        datasetIds={selectedAssetIds}
                        disabled={!identifier || !version || registerVirtualDatasets.isPending || disabled}
                        pending={registerVirtualDatasets.isPending}
                        onCopyToProject={async ({ projectToCopyTo, datasetIds }) => {
                            const result = await registerVirtualDatasets.mutateAsync({
                                provider: 'ember',
                                project: projectToCopyTo,
                                dandiset: identifier,
                                version,
                                assetIds: datasetIds,
                                assetDatatypes,
                            });
                            const createdCount = result.created?.length ?? 0;
                            const existingCount = result.existing?.length ?? 0;
                            enqueueSnackbar(
                                createdCount > 0
                                    ? `${createdCount} EMBER asset${createdCount === 1 ? '' : 's'} added to Project Data`
                                    : `${existingCount || datasetIds.length} selected asset${datasetIds.length === 1 ? ' is' : 's are'} already in that project`,
                                { variant: createdCount > 0 ? 'success' : 'info' }
                            );
                        }}
                    >
                        Copy {selectedAssetIds.length} to project
                    </CopyDatasetsToProjectButton>
                    <Button variant="text" size="small" startIcon={<X size={14} />} onClick={onClearSelection}>
                        Clear selection
                    </Button>
                </>
            )}
            <EmberDownloadDialog
                open={downloadOpen}
                onClose={() => setDownloadOpen(false)}
                identifier={identifier}
                dandiset={dandiset}
            />
        </Box>
    );
}

export default EmberTableActions;
