import { IApp } from '@/models/App.model';
import { Box, Heading, Text } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';

export function AppsTableNameCell({ getValue }: CellContext<IApp, string>) {
    const value = getValue();
    return (
        <Text fontWeight="bold" color="primary.500" whiteSpace="wrap" fontSize="md" lineHeight="normal">
            {value}
        </Text>
    );
}

export function AppsTableNameHeader({ table, column }: HeaderContext<IApp, unknown>) {
    return (
        <Box>
            <Heading size="sm">Name</Heading>
        </Box>
    );
}
