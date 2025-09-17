import { IDataset } from '@/models/Dataset.model';
import { CellContext } from '@tanstack/react-table';
import { Tooltip, Typography } from '@mui/material';
import prettyBytes from 'pretty-bytes';

function DataTableCell({ getValue, column, row }: CellContext<IDataset, unknown>) {
    const cellValue = getValue();
    if (column.id === 'Created') {
        if (column.getIsGrouped() && row.depth === 1) {
            return null;
        } else {
            const formattedDate = new Date(cellValue as string).toLocaleDateString();
            return (
                <Typography variant="body2" sx={{ fontSize: '12px' }}>
                    {formattedDate}
                </Typography>
            );
        }
    } else if (column.id === 'Size') {
        const value = getValue<number>();
        if (!value) return null;

        const sizeString = prettyBytes(value);

        if (row.getIsExpanded() && row.depth === 0) {
            // is parent grouped row
            return (
                <Typography
                    variant="body2"
                    sx={{ fontSize: '12px' }}
                    color={column.getIsSorted() ? 'primary.main' : 'inherit'}
                >
                    Total: {sizeString}
                </Typography>
            );
        } else {
            return (
                <Typography
                    variant="body2"
                    sx={{ fontSize: '12px' }}
                    color={column.getIsSorted() ? 'primary.main' : 'inherit'}
                >
                    {sizeString}
                </Typography>
            );
        }
    } else if (column.id === 'Subject / Session') {
        if (column.getIsGrouped() && row.depth === 1) {
            return null;
        } else {
            return (
                <Typography variant="body2" sx={{ fontSize: '12px' }}>
                    {cellValue as string}
                </Typography>
            );
        }
    } else {
        return (
            <Tooltip title={cellValue as string} placement="right">
                <Typography variant="body2" sx={{ fontSize: '12px' }} className="line-clamp-1">
                    {cellValue as string}
                </Typography>
            </Tooltip>
        );
    }
}

export default DataTableCell;
