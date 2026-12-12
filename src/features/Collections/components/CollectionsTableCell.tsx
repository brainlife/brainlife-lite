import { ICollection } from '@/domains/collection/Collection.model';
import { Typography } from '@mui/material';
import { CellContext } from '@tanstack/react-table';

function CollectionsTableCell({ getValue, column }: CellContext<ICollection, unknown>) {
    if (column.id === 'Name') {
        const cellValue = getValue() as string | undefined;
        return (
            <Typography whiteSpace="wrap" variant="body2">
                {cellValue}
            </Typography>
        );
    } else if (column.id === 'Authors') {
        const cellValue = getValue() as string[] | undefined;
        const authorsAsString = cellValue?.join(', ');
        return (
            <Typography variant="body2" whiteSpace="wrap">
                {authorsAsString}
            </Typography>
        );
    }
}

export default CollectionsTableCell;
