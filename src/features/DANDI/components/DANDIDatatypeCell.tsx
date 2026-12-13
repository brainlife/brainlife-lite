import DatatypeNext from '@/domains/datatype/DatatypeNext';
import { Typography } from '@mui/material';
import { DANDI_NIFTI_DATATYPES, suggestedDandiDatatype } from '@/domains/dandi/dandiDatatypeMapping';
import { useDANDINavigation } from '../contexts/DANDINavigationContext';
import type { DANDITableCellContext } from '../hooks/useDANDITableState';

function DANDIDatatypeCell(context: DANDITableCellContext) {
    const { identifier } = useDANDINavigation();
    const path = context.row.original.path;
    const rowPath = path.toLowerCase();

    if (rowPath.endsWith('.nwb')) {
        return <DatatypeNext name={context.getValue<string>()} />;
    }

    if (rowPath.endsWith('.nii.gz')) {
        const suggestedId = suggestedDandiDatatype(identifier || '', path);
        const selected = DANDI_NIFTI_DATATYPES.find((datatype) => datatype.id === suggestedId);
        if (selected) {
            return <DatatypeNext name={selected.name} useShortName />;
        }
        return (
            <Typography variant="body2" sx={{ fontSize: '12px' }} noWrap>
                Multiple datatypes available
            </Typography>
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
