import CopyDatasetsToProjectButton from '@/components/CopyDatasetsToProjectButton';
import { IDandiAsset } from '@/models/Dandi.model';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    TextField,
    Typography,
} from '@mui/material';
import { useState } from 'react';
import { canRegisterDandiAsset, DANDI_NIFTI_DATATYPES, suggestedDandiDatatype } from '../dandiDatatypeMapping';

export default function DANDIMapToProjectDialog({
    assets,
    identifier,
    pending,
    onClose,
    onRegister,
}: {
    assets: IDandiAsset[];
    identifier: string;
    pending: boolean;
    onClose: () => void;
    onRegister: (project: string, mappings: Record<string, string>) => Promise<void>;
}) {
    const [mappings, setMappings] = useState<Record<string, string>>(() =>
        Object.fromEntries(
            assets.map((asset) => [asset.asset_id, suggestedDandiDatatype(identifier, asset.path) || ''])
        )
    );
    const [editing, setEditing] = useState<Record<string, boolean>>({});
    const valid =
        assets.length > 0 && assets.every((asset) => canRegisterDandiAsset(asset.path, mappings[asset.asset_id]));
    return (
        <Dialog open onClose={pending ? undefined : onClose} fullWidth maxWidth="sm">
            <DialogTitle>Review file datatypes</DialogTitle>
            <DialogContent dividers>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Recognized files are mapped automatically. Choose a datatype for any remaining files.
                </Typography>
                {assets.map((asset) => (
                    <Box key={asset.asset_id} sx={{ mb: 2 }}>
                        <Typography variant="body2" sx={{ overflowWrap: 'anywhere', mb: 1 }} title={asset.path}>
                            {asset.path.split('/').pop()}
                        </Typography>
                        {asset.path.toLowerCase().endsWith('.nwb') ? (
                            <Typography variant="body2">neuro/nwb</Typography>
                        ) : mappings[asset.asset_id] && !editing[asset.asset_id] ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body2">
                                    {
                                        DANDI_NIFTI_DATATYPES.find(
                                            (datatype) => datatype.id === mappings[asset.asset_id]
                                        )?.name
                                    }
                                </Typography>
                                <Button
                                    size="small"
                                    disabled={pending}
                                    onClick={() => setEditing((previous) => ({ ...previous, [asset.asset_id]: true }))}
                                    aria-label={`Change datatype for ${asset.path.split('/').pop()}`}
                                >
                                    Change
                                </Button>
                            </Box>
                        ) : (
                            <TextField
                                select
                                fullWidth
                                size="small"
                                label="Datatype"
                                value={mappings[asset.asset_id] || ''}
                                disabled={pending}
                                SelectProps={{
                                    inputProps: { 'aria-label': `Datatype for ${asset.path.split('/').pop()}` },
                                }}
                                onChange={(event) =>
                                    setMappings((previous) => ({ ...previous, [asset.asset_id]: event.target.value }))
                                }
                            >
                                <MenuItem value="">Choose datatype</MenuItem>
                                {DANDI_NIFTI_DATATYPES.map((datatype) => (
                                    <MenuItem key={datatype.id} value={datatype.id}>
                                        {datatype.name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        )}
                    </Box>
                ))}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={pending}>
                    Cancel
                </Button>
                <CopyDatasetsToProjectButton
                    datasetIds={assets.map((asset) => asset.asset_id)}
                    disabled={!valid || pending}
                    pending={pending}
                    onCopyToProject={async ({ projectToCopyTo }) => {
                        await onRegister(projectToCopyTo, mappings);
                        onClose();
                    }}
                >
                    Add {assets.length} to project
                </CopyDatasetsToProjectButton>
            </DialogActions>
        </Dialog>
    );
}
