import { IDataset } from '@/models/Dataset.model';
import { Box, Text } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';

export function DataTableDescriptionCell({ getValue }: CellContext<IDataset, unknown>) {
    const value = getValue<string>();
    if (!value) {
        return null;
    }
    return (
        <Box>
            <Text whiteSpace="wrap" fontSize="xs">
                {value}
            </Text>
        </Box>
    );
}
