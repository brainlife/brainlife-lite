import DatatypeNext from '@/components/DatatypeNext';
import { Box, Menu, MenuItem, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { DANDI_NIFTI_DATATYPES } from '../dandiDatatypeMapping';
import type { DANDITableCellContext } from '../hooks/useDANDITableState';

export function DANDINiftiDatatypeMenu({
    anchorEl,
    datatypeId,
    onClose,
    onSelect,
}: {
    anchorEl: HTMLElement | null;
    datatypeId?: string;
    onClose: () => void;
    onSelect: (datatypeId: string) => void;
}) {
    return (
        <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={onClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        >
            {DANDI_NIFTI_DATATYPES.map((datatype) => (
                <MenuItem
                    key={datatype.id}
                    selected={datatype.id === datatypeId}
                    onClick={() => {
                        onSelect(datatype.id);
                        onClose();
                    }}
                >
                    <DatatypeNext name={datatype.name} useShortName />
                </MenuItem>
            ))}
        </Menu>
    );
}

function DANDIDatatypeCell({
    datatypeId,
    onDatatypeChange,
    ...context
}: DANDITableCellContext & {
    datatypeId?: string;
    onDatatypeChange: (datatypeId: string) => void;
}) {
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const selected = DANDI_NIFTI_DATATYPES.find((datatype) => datatype.id === datatypeId);
    const rowPath = context.row.original.path.toLocaleLowerCase();

    if (rowPath.endsWith('.nwb')) {
        return <DatatypeNext name={context.getValue<string>()} />;
    }

    if (rowPath.endsWith('.nii.gz')) {
        return (
            <Box onClick={(event) => event.stopPropagation()} sx={{ display: 'flex', alignItems: 'center' }}>
                {selected ? (
                    <Box
                        component="button"
                        type="button"
                        aria-haspopup="menu"
                        aria-label={selected.name}
                        onClick={(event: MouseEvent<HTMLButtonElement>) => setAnchorEl(event.currentTarget)}
                        sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.5,
                            p: 0,
                            border: 0,
                            bgcolor: 'transparent',
                            color: 'text.primary',
                            cursor: 'pointer',
                            font: 'inherit',
                            fontSize: '12px',
                            textAlign: 'left',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        <DatatypeNext name={selected.name} useShortName />
                        <ChevronDown size={14} />
                    </Box>
                ) : (
                    <Typography variant="body2" sx={{ fontSize: '12px' }} noWrap>
                        Multiple datatypes available
                    </Typography>
                )}
                <DANDINiftiDatatypeMenu
                    anchorEl={anchorEl}
                    datatypeId={datatypeId}
                    onClose={() => setAnchorEl(null)}
                    onSelect={onDatatypeChange}
                />
            </Box>
        );
    }

    return (
        <Typography
            variant="body2"
            color="warning.dark"
            sx={{ fontSize: '12px', minHeight: '24px', display: 'flex', alignItems: 'center' }}
        >
            unknown
        </Typography>
    );
}

export default DANDIDatatypeCell;
