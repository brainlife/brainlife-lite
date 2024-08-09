import { IApp } from '@/models/App.model';
import { Badge, Box, Heading, Text } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';

export function AppsTableTagsCell({ getValue }: CellContext<IApp, string[]>) {
    const value = getValue().sort();
    return (
        <Box whiteSpace="wrap">
            {value.map((tag) => (
                <Badge key={tag} m="1" size="xs" whiteSpace="break-spaces">
                    {tag}
                </Badge>
            ))}
        </Box>
    );
}

export function AppsTableTagsHeader({ table, column }: HeaderContext<IApp, unknown>) {
    return (
        <Box>
            <Heading size="sm">Tags</Heading>
        </Box>
    );
}
