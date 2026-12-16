import { Tooltip, Typography } from '@mui/material';
import prettyBytes from 'pretty-bytes';
import { SUBJECT_SESSION_COLUMN_ID, type DataTableCellContext } from './useDataTableState';
import { lineClampSx } from '@/ui/sx.helpers';

function DataTableCell({ getValue, column, row }: DataTableCellContext) {
    const cellValue = getValue();
    if (column.id === 'Created') {
        const formattedDate = new Date(cellValue as string).toLocaleDateString();
        return (
            <Typography variant="data" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {formattedDate}
            </Typography>
        );
    } else if (column.id === 'Size') {
        const value = getValue<number>();
        if (!value) {
            if (row.original.storage_config?.provider !== 'bossdb') return null;
            return <Typography variant="data">Remote</Typography>;
        }

        const sizeString = prettyBytes(value);

        return (
            <Typography variant="data" sx={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                {sizeString}
            </Typography>
        );
    } else if (column.id === SUBJECT_SESSION_COLUMN_ID) {
        return (
            <Typography variant="data" sx={{ fontWeight: 500, letterSpacing: '0.02em' }}>
                {cellValue as string}
            </Typography>
        );
    } else {
        return (
            <Tooltip title={cellValue as string} placement="right">
                <Typography variant="data" sx={{ wordBreak: 'break-all', ...lineClampSx(1) }}>
                    {cellValue as string}
                </Typography>
            </Tooltip>
        );
    }
}

export default DataTableCell;
