import { IApp } from '@/models/App.model';
import { Box, Heading, Text } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';

export function AppsTableGithubCell({ getValue }: CellContext<IApp, string>) {
    const value = getValue();
    return (
        <Text whiteSpace="wrap" fontSize="xs" lineHeight="normal">
            {value}
        </Text>
    );
}

export function AppsTableGithubHeader({ table, column }: HeaderContext<IApp, unknown>) {
    return (
        <Box>
            <Heading size="sm">Github</Heading>
        </Box>
    );
}
