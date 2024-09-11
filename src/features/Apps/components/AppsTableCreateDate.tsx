import { IBrainlifeLiteApp } from '@/models/App.model';
import { Box, Heading } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';

export function AppsTableCreateDateCell({ getValue }: CellContext<IBrainlifeLiteApp, string>) {
    const value = getValue<string>();
    if (!value) return '';
    const date = new Date(value).toLocaleDateString();
    return date;
}

export function AppsTableCreateDateHeader() {
    return (
        <Box>
            <Heading size="sm">Created</Heading>
        </Box>
    );
}
