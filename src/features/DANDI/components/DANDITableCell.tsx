import DatatypeNext from '@/components/DatatypeNext';
import { Typography } from '@mui/material';
import prettyBytes from 'pretty-bytes';
import type { DANDITableCellContext } from '../hooks/useDANDITableState';

function DANDITableCell({ getValue, column, row }: DANDITableCellContext) {
    if (column.id === 'Datatype') {
        const type = getValue<string>();
        return <DatatypeNext name={type} />;
    }

    if (column.id === 'Size') {
        const size = getValue<number | undefined>();
        return (
            <Typography variant="body2" color="text.secondary">
                {size != null ? prettyBytes(size) : '—'}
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
