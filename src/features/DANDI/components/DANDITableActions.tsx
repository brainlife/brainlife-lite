import CopyDatasetsToProjectButton from '@/components/CopyDatasetsToProjectButton';
import { useRegisterVirtualDatasets } from '@/hooks/useRegisterVirtualDatasets';
import { IDandiAsset, IDandiset } from '@/models/Dandi.model';
import { Box, Button, Typography } from '@mui/material';
import { Download } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { useState } from 'react';
import DANDIDownloadDialog from './DANDIDownloadDialog';
import DANDIMapToProjectDialog from './DANDIMapToProjectDialog';
import { canRegisterDandiAsset, DANDI_NIFTI_DATATYPES, suggestedDandiDatatype } from '../dandiDatatypeMapping';

function DANDITableActions({
    selectedAssetIds,
    selectedAssets,
    identifier,
    dandiset,
    version,
}: {
    selectedAssetIds: string[];
    selectedAssets: IDandiAsset[];
    identifier: string;
    dandiset?: IDandiset | undefined | null;
    version: string;
}) {
    const [downloadOpen, setDownloadOpen] = useState(false);
    const registerVirtualDatasets = useRegisterVirtualDatasets();
    const [mappingOpen, setMappingOpen] = useState(false);
    const hasNifti = selectedAssets.some((asset) => asset.path.toLowerCase().endsWith('.nii.gz'));
    const automaticMappings = Object.fromEntries(
        selectedAssets.flatMap((asset) => {
            const datatype = suggestedDandiDatatype(identifier, asset.path);
            return datatype ? [[asset.asset_id, datatype]] : [];
        })
    );
    const needsMapping = selectedAssets.some(
        (asset) => !canRegisterDandiAsset(asset.path, automaticMappings[asset.asset_id])
    );
    const mappingSummary = selectedAssets.reduce<Record<string, number>>((summary, asset) => {
        const name =
            DANDI_NIFTI_DATATYPES.find((datatype) => datatype.id === automaticMappings[asset.asset_id])?.name ||
            'neuro/nwb';
        summary[name] = (summary[name] || 0) + 1;
        return summary;
    }, {});
    const register = async (project: string, assetDatatypes?: Record<string, string>) => {
        const result = await registerVirtualDatasets.mutateAsync({
            provider: 'dandi',
            project,
            dandiset: identifier,
            version,
            assetIds: selectedAssetIds,
            assetDatatypes,
        });
        const createdCount = result.created?.length ?? 0;
        const existingCount = result.existing?.length ?? 0;
        enqueueSnackbar(
            createdCount > 0
                ? `${createdCount} DANDI asset${createdCount === 1 ? '' : 's'} added to Project Data`
                : `${existingCount || selectedAssetIds.length} selected asset${selectedAssetIds.length === 1 ? ' is' : 's are'} already in that project`,
            { variant: createdCount > 0 ? 'success' : 'info' }
        );
    };

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
            <Button
                variant="outlined"
                size="small"
                startIcon={<Download size={16} />}
                onClick={() => setDownloadOpen(true)}
            >
                Download Entire Dataset
            </Button>
            {selectedAssetIds.length > 0 &&
                (needsMapping ? (
                    <Button
                        variant="contained"
                        size="small"
                        onClick={() => setMappingOpen(true)}
                        disabled={!identifier || !version || selectedAssets.length !== selectedAssetIds.length}
                    >
                        Add {selectedAssetIds.length} to project
                    </Button>
                ) : (
                    <CopyDatasetsToProjectButton
                        datasetIds={selectedAssetIds}
                        disabled={
                            !identifier ||
                            !version ||
                            registerVirtualDatasets.isPending ||
                            selectedAssets.length !== selectedAssetIds.length
                        }
                        pending={registerVirtualDatasets.isPending}
                        tooltipTitle="Add data to project"
                        renderSummary={({ onClose, pending }) => (
                            <Box>
                                {Object.entries(mappingSummary).map(([name, count]) => (
                                    <Typography key={name} variant="body2">
                                        {count} × {name}
                                    </Typography>
                                ))}
                                {hasNifti && (
                                    <Button
                                        size="small"
                                        disabled={pending}
                                        onClick={() => {
                                            onClose();
                                            setMappingOpen(true);
                                        }}
                                    >
                                        Change datatypes
                                    </Button>
                                )}
                            </Box>
                        )}
                        onCopyToProject={({ projectToCopyTo }) => register(projectToCopyTo, automaticMappings)}
                    >
                        Add {selectedAssetIds.length} to project
                    </CopyDatasetsToProjectButton>
                ))}
            {mappingOpen && hasNifti && (
                <DANDIMapToProjectDialog
                    key={`${identifier}/${version}/${selectedAssetIds.join(',')}`}
                    assets={selectedAssets}
                    identifier={identifier}
                    pending={registerVirtualDatasets.isPending}
                    onClose={() => setMappingOpen(false)}
                    onRegister={register}
                />
            )}
            <DANDIDownloadDialog
                open={downloadOpen}
                onClose={() => setDownloadOpen(false)}
                identifier={identifier}
                dandiset={dandiset}
            />
        </Box>
    );
}

export default DANDITableActions;
