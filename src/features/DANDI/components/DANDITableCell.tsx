import DatatypeNext from '@/components/DatatypeNext';
import { Tooltip, Typography } from '@mui/material';
import { SUBJECT_SESSION_COLUMN_ID } from '../hooks/useDANDITableState.helpers';
import type { DANDITableCellContext } from '../hooks/useDANDITableState';

function DANDITableCell({ getValue, column, row }: DANDITableCellContext) {
    if (column.id === 'Datatype') {
        if (!row.original.path.toLowerCase().endsWith('.nwb')) {
            return (
                <Typography variant="body2" color="warning.dark" sx={{ fontSize: '12px' }}>
                    unknown
                </Typography>
            );
        }
        return <DatatypeNext name={getValue<string>()} />;
    }

    if (column.id === SUBJECT_SESSION_COLUMN_ID) {
        return (
            <Typography variant="body2" sx={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.02em' }} noWrap>
                {getValue<string>() || '—'}
            </Typography>
        );
    }

    if (column.id === 'Asset') {
        return (
            <Tooltip title={getValue<string>()} placement="right">
                <Typography variant="body2" sx={{ fontSize: '10px' }} className="line-clamp-1">
                    {getValue<string>()}
                </Typography>
            </Tooltip>
        );
    }

    return (
        <Typography variant="body2" sx={{ fontSize: '10px' }} noWrap>
            {getValue<string | undefined>() || '—'}
        </Typography>
    );
}

export default DANDITableCell;
