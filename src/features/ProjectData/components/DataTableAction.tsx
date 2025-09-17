import VisualizeDatatypeButton from '@/components/VisualizeDatatypeButton';
import { IDataset } from '@/models/Dataset.model';
import { Box } from '@mui/material';
import { CellContext } from '@tanstack/react-table';
import { ChevronDown, Eye } from 'lucide-react';

export function DataTableAction({ row }: CellContext<IDataset, unknown>) {
    if (row.getIsGrouped()) {
        return null;
    }

    return (
        <Box>
            <VisualizeDatatypeButton
                disableElevation
                dataset={row.original ?? undefined}
                variant="contained"
                sx={{ fontSize: '9px', padding: '2px 4px' }}
            >
                <Eye size={12} style={{ marginRight: '4px' }} />
                Visualize
                <ChevronDown size={12} style={{ marginLeft: '4px' }} />
            </VisualizeDatatypeButton>
        </Box>
    );
}
