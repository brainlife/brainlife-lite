import { IApp } from '@/models/App.model';
import { Box, Heading } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';

export function AppsTableCreateDateCell({ getValue }: CellContext<IApp, string>) {
    const value = getValue<string>();
    if (!value) return '';
    const date = new Date(value).toLocaleDateString();
    return date;
}

export function AppsTableCreateDateHeader({ table, column }: HeaderContext<IApp, unknown>) {
    return (
        <Box>
            <Heading size="sm">Created</Heading>
        </Box>
    );
}
