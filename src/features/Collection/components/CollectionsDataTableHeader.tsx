import { ICollectionDataset } from '@/domains/dataset/Dataset.model';
import { Box, Typography } from '@mui/material';
import { HeaderContext } from '@tanstack/react-table';

function CollectionsDataTableHeader({ column }: HeaderContext<ICollectionDataset, unknown>) {
    return (
        <Box sx={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2">{column.id}</Typography>
        </Box>
    );
}

export default CollectionsDataTableHeader;
