import { IBrainlifeLiteApp } from '@/models/App.model';
import { Box, Heading, Text } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';

export function AppsTableNameCell({ getValue }: CellContext<IBrainlifeLiteApp, string>) {
    const value = getValue();
    return (
        <Text fontWeight="bold" color="primary.500" whiteSpace="wrap" fontSize="md" lineHeight="normal">
            {value}
        </Text>
    );
}

export function AppsTableNameHeader() {
    return (
        <Box>
            <Heading size="sm">Name</Heading>
        </Box>
    );
}
