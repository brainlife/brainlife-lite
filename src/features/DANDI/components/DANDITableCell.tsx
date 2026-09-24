import DatatypeNext from '@/components/DatatypeNext';
import { Typography } from '@mui/material';
import prettyBytes from 'pretty-bytes';
import { SUBJECT_SESSION_COLUMN_ID } from '../hooks/useDANDITableState.helpers';
import type { DANDITableCellContext } from '../hooks/useDANDITableState';

function DANDITableCell({ getValue, column, row }: DANDITableCellContext) {
    if (column.id === 'Datatype') {
        if (!row.original.path.toLowerCase().endsWith('.nwb')) {
            return (
                <Typography variant="body2" color="warning.dark">
                    unknown
                </Typography>
            );
        }
        return <DatatypeNext name={getValue<string>()} />;
    }

    if (column.id === 'Size') {
        const size = getValue<number | undefined>();
        return (
            <Typography variant="body2" color="text.secondary">
                {size != null ? prettyBytes(size) : '—'}
            </Typography>
        );
    }

    if (column.id === SUBJECT_SESSION_COLUMN_ID) {
        return (
            <Typography variant="body2" sx={{ fontWeight: 600, letterSpacing: '0.02em' }} noWrap>
                {getValue<string>() || '—'}
            </Typography>
        );
    }

    if (column.id === 'Asset') {
        return (
            <Typography variant="body2" title={row.original.path} noWrap>
                {getValue<string>()}
            </Typography>
        );
    }

    return (
        <Typography variant="body2" noWrap>
            {getValue<string | undefined>() || '—'}
        </Typography>
    );
}

export default DANDITableCell;
