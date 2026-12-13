import { DANDI_NIFTI_DATATYPES } from '@/domains/dandi/dandiDatatypeMapping';
import { Box, MenuItem, Select, Typography } from '@mui/material';
import type { Dispatch, SetStateAction } from 'react';
import type { EmberTableCellContext } from '../hooks/useEmberTableState';
import EmberTableCell from './EmberTableCell';

export function createEmberDatatypeCell(
    assetDatatypes: Record<string, string>,
    setAssetDatatypes: Dispatch<SetStateAction<Record<string, string>>>
) {
    return function EmberDatatypeCell(context: EmberTableCellContext<string>) {
        const asset = context.row.original;
        if (!asset.path.toLowerCase().endsWith('.nii.gz')) return <EmberTableCell {...context} />;
        return (
            <Box onClick={(event) => event.stopPropagation()}>
                <Typography variant="caption" color="text.secondary">
                    nii.gz
                </Typography>
                <Select
                    size="small"
                    fullWidth
                    displayEmpty
                    value={assetDatatypes[asset.asset_id] || ''}
                    inputProps={{ 'aria-label': `Datatype for ${asset.path.split('/').pop()}` }}
                    onChange={(event) => {
                        const value = event.target.value;
                        setAssetDatatypes((previous) => ({ ...previous, [asset.asset_id]: value }));
                    }}
                >
                    <MenuItem value="">Choose datatype</MenuItem>
                    {DANDI_NIFTI_DATATYPES.map((datatype) => (
                        <MenuItem key={datatype.id} value={datatype.id}>
                            {datatype.name}
                        </MenuItem>
                    ))}
                </Select>
            </Box>
        );
    };
}
