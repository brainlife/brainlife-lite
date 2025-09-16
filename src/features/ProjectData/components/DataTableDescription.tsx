import { IDataset } from '@/models/Dataset.model';
import { Box, Typography } from '@mui/material';
import { CellContext } from '@tanstack/react-table';

export function DataTableDescriptionCell({ getValue }: CellContext<IDataset, unknown>) {
    const value = getValue<string>();
    if (!value) {
        return null;
    }
    return (
        <Box>
            <Typography
                variant="caption"
                sx={{
                    whiteSpace: 'wrap',
                    fontSize: '0.75rem',
                }}
            >
                {value}
            </Typography>
        </Box>
    );
}
