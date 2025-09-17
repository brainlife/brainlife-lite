import { ICollectionDataset } from '@/models/Dataset.model';
import { Typography } from '@mui/material';
import { CellContext } from '@tanstack/react-table';

function CollectionsDataTableCell({ getValue }: CellContext<ICollectionDataset, unknown>) {
    const cellValue = getValue();

    return <Typography variant="body2">{cellValue as string}</Typography>;
}

export default CollectionsDataTableCell;
