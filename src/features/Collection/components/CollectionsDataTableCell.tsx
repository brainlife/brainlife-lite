import { SUBJECT_SESSION_COLUMN_ID } from '@/features/Collection/Collection.helpers';
import { ICollectionDataset } from '@/domains/dataset/Dataset.model';
import { Typography } from '@mui/material';
import { CellContext } from '@tanstack/react-table';

function CollectionsDataTableCell({ getValue, column }: CellContext<ICollectionDataset, unknown>) {
    if (column.id === SUBJECT_SESSION_COLUMN_ID) {
        return (
            <Typography variant="body2" sx={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.02em' }}>
                {getValue<string>() || '—'}
            </Typography>
        );
    }

    return (
        <Typography variant="body2" sx={{ fontSize: '12px' }}>
            {getValue<string>() || '—'}
        </Typography>
    );
}

export default CollectionsDataTableCell;
