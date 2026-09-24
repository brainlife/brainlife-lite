import DatatypeNext from '@/components/DatatypeNext';
import { Tooltip, Typography } from '@mui/material';
import prettyBytes from 'pretty-bytes';
import { SUBJECT_SESSION_COLUMN_ID } from '../hooks/useEmberTableState.helpers';
import type { EmberTableCellContext } from '../hooks/useEmberTableState';

function EmberTableCell({ getValue, column, row }: EmberTableCellContext) {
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

    if (column.id === 'Size') {
        const size = getValue<number | undefined>();
        return (
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '12px', whiteSpace: 'nowrap' }}>
                {size != null ? prettyBytes(size) : '—'}
            </Typography>
        );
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

export default EmberTableCell;
