import ExpandableText from '@/components/ExpandableText';
import { IApp } from '@/models/App.model';
import { Box, Heading } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';

export function AppsTableDescriptionCell({ getValue }: CellContext<IApp, string>) {
    const value = getValue();
    return (
        <Box>
            <ExpandableText
                text={value}
                textProps={{ whiteSpace: 'wrap', fontSize: 'xs', wordBreak: 'break-word' }}
                noOfLines={2}
            />
        </Box>
    );
}

export function AppsTableDescriptionHeader({ table, column }: HeaderContext<IApp, unknown>) {
    return (
        <Box>
            <Heading size="sm">Description</Heading>
        </Box>
    );
}
