import { IDataset } from '@/models/Dataset.model';
import { Box } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';
import SelectDatatypeVisualizer from './SelectDatatypeVisualizer';

export function DataTableActions({ row }: CellContext<IDataset, unknown>) {
    if (row.getIsGrouped()) {
        return null;
    }

    return (
        <Box>
            <SelectDatatypeVisualizer dataset={row.original} />
        </Box>
    );
}
