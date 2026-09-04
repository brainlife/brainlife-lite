import { ICollectionDataset } from '@/models/Dataset.model';
import { Box, Chip } from '@mui/material';
import { CellContext } from '@tanstack/react-table';

function CollectionsDataTableAnnotationsCell({ getValue }: CellContext<ICollectionDataset, unknown>) {
    const annotations = getValue<string[] | undefined>();
    if (!annotations || annotations.length === 0) return null;
    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, alignItems: 'center' }}>
            {annotations.map((annotation) => (
                <Chip
                    key={annotation}
                    label={annotation}
                    size="small"
                    variant="outlined"
                    color="primary"
                    sx={{
                        height: 22,
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        borderRadius: '6px',
                        borderColor: 'primary.200',
                        bgcolor: 'primary.50',
                        color: 'primary.main',
                        '& .MuiChip-label': { px: 1 },
                    }}
                />
            ))}
        </Box>
    );
}

export default CollectionsDataTableAnnotationsCell;
