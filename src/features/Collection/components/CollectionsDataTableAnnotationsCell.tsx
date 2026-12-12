import DatatypeNext from '@/domains/datatype/DatatypeNext';
import { ICollectionDataset } from '@/domains/dataset/Dataset.model';
import { Box } from '@mui/material';
import { CellContext } from '@tanstack/react-table';

function CollectionsDataTableAnnotationsCell({ getValue }: CellContext<ICollectionDataset, unknown>) {
    const annotations = getValue<string[] | undefined>();
    if (!annotations || annotations.length === 0) return null;
    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, alignItems: 'center' }}>
            <DatatypeNext annotations={annotations} name="" />
        </Box>
    );
}

export default CollectionsDataTableAnnotationsCell;
