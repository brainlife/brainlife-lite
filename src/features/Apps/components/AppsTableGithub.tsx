import { IBrainlifeLiteApp } from '@/models/App.model';
import { Box, Heading, Text } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';

export function AppsTableGithubCell({ getValue }: CellContext<IBrainlifeLiteApp, string>) {
    const value = getValue();
    return (
        <Text whiteSpace="wrap" wordBreak="break-all" fontSize="xs" lineHeight="normal">
            {value}
        </Text>
    );
}

export function AppsTableGithubHeader() {
    return (
        <Box>
            <Heading size="sm">Github</Heading>
        </Box>
    );
}
