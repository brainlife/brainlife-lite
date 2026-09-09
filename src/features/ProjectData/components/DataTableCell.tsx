import { Tooltip, Typography } from '@mui/material';
import prettyBytes from 'pretty-bytes';
import { SUBJECT_SESSION_COLUMN_ID, type DataTableCellContext } from '../hooks/useDataTableState';

function DataTableCell({ getValue, column, row }: DataTableCellContext) {
    const cellValue = getValue();
    if (column.id === 'Created') {
        const formattedDate = new Date(cellValue as string).toLocaleDateString();
        return (
            <Typography variant="body2" sx={{ fontSize: '12px' }}>
                {formattedDate}
            </Typography>
        );
    } else if (column.id === 'Size') {
        const value = getValue<number>();
        if (!value) {
            if (row.original.storage_config?.provider !== 'bossdb') return null;
            return <Typography sx={{ fontSize: '12px' }}>Remote</Typography>;
        }

        const sizeString = prettyBytes(value);

        return (
            <Typography variant="body2" sx={{ fontSize: '12px', whiteSpace: 'nowrap' }}>
                {sizeString}
            </Typography>
        );
    } else if (column.id === SUBJECT_SESSION_COLUMN_ID) {
        return (
            <Typography variant="body2" sx={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.02em' }}>
                {cellValue as string}
            </Typography>
        );
    } else {
        return (
            <Tooltip title={cellValue as string} placement="right">
                <Typography variant="body2" sx={{ fontSize: '10px' }} className="line-clamp-1">
                    {cellValue as string}
                </Typography>
            </Tooltip>
        );
    }
}

export default DataTableCell;
