import ExpandableText from '@/components/ExpandableText';
import { IBrainlifeLiteApp } from '@/models/App.model';
import { Box, Heading } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';

export function AppsTableDescriptionCell({ getValue }: CellContext<IBrainlifeLiteApp, string>) {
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

export function AppsTableDescriptionHeader() {
    return (
        <Box>
            <Heading size="sm">Description</Heading>
        </Box>
    );
}
