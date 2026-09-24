import useShiftClickSelection from '@/features/ProjectData/hooks/useShiftClickSelection';
import { Box, Checkbox } from '@mui/material';
import { useState, type ChangeEvent } from 'react';
import { canRegisterDandiAsset } from '../dandiDatatypeMapping';
import type { DANDITableCellContext } from '../hooks/useDANDITableState';
import { DANDINiftiDatatypeMenu } from './DANDIDatatypeCell';

export function DANDITableSelectCell({
    row,
    table,
    datatypeId,
    onChooseDatatype,
}: DANDITableCellContext & {
    datatypeId?: string;
    onChooseDatatype: (datatypeId: string) => void;
}) {
    const { handleSelectClick } = useShiftClickSelection(table);
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const filename = row.original.path.split('/').pop() || row.original.path;
    const isNifti = row.original.path.toLowerCase().endsWith('.nii.gz');
    const needsDatatype = isNifti && !canRegisterDandiAsset(row.original.path, datatypeId);

    const openDatatypeMenu = (event: ChangeEvent<HTMLInputElement>, checked: boolean) => {
        if (checked) setAnchorEl(event.currentTarget);
    };

    return (
        <Box onClick={(event) => event.stopPropagation()} sx={{ display: 'flex', alignItems: 'center' }}>
            {needsDatatype ? (
                <Checkbox
                    size="small"
                    checked={false}
                    onChange={openDatatypeMenu}
                    onClick={(event) => event.stopPropagation()}
                    inputProps={{ 'aria-label': `Datatype options for ${filename}` }}
                    sx={{ padding: '2px' }}
                />
            ) : (
                <Checkbox
                    size="small"
                    checked={row.getIsSelected()}
                    disabled={!row.getCanSelect()}
                    sx={{
                        display: row.getCanSelect() ? 'inherit' : 'none',
                        padding: '2px',
                    }}
                    onClick={(event) => {
                        event.stopPropagation();
                        event.preventDefault();
                        handleSelectClick(row, event);
                    }}
                    onChange={(event) => event.stopPropagation()}
                    inputProps={{ 'aria-label': `Select ${filename}` }}
                />
            )}
            {isNifti && (
                <DANDINiftiDatatypeMenu
                    anchorEl={anchorEl}
                    datatypeId={datatypeId}
                    onClose={() => setAnchorEl(null)}
                    onSelect={onChooseDatatype}
                />
            )}
        </Box>
    );
}
